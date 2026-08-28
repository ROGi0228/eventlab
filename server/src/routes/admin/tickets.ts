import { Router } from "express";
import { pool } from "../../db/pool.js";
import { requireAdmin } from "../../middleware/adminAuth.js";
import { parseTicketInput } from "../../tickets.js";

export const adminTicketsRouter = Router();
adminTicketsRouter.use(requireAdmin);

adminTicketsRouter.post("/scan", async (req, res) => {
  const code = parseTicketInput(String((req.body as { code?: string })?.code ?? ""));
  if (!code) {
    res.status(400).json({ error: "code is required" });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("begin");

    const { rows } = await client.query(
      `select bs.id as booking_seat_id, bs.guest_name, bs.used_at, bs.cancelled_at,
              b.status, b.contact, b.total_price_krw,
              e.title as event_title, e.event_date, e.event_time, e.venue,
              (select count(distinct s2.floor) from seats s2 where s2.event_id = e.id) > 1 as has_floors,
              s.row_label as row, s.seat_number as number, s.floor, z.name as zone
       from booking_seats bs
       join bookings b on b.id = bs.booking_id
       join events e on e.id = b.event_id
       join seats s on s.id = bs.seat_id
       join seat_zones z on z.id = s.zone_id
       where bs.ticket_code = $1
       for update of bs`,
      [code]
    );

    const row = rows[0];
    if (!row) {
      await client.query("rollback");
      res.status(404).json({ error: "Ticket not found", result: "not_found" });
      return;
    }

    const booking = {
      event_title: row.event_title,
      event_date: row.event_date,
      event_time: row.event_time,
      venue: row.venue,
      has_floors: row.has_floors,
      customer_name: row.guest_name,
      used_at: row.used_at,
      seats: [{ row: row.row, number: row.number, floor: row.floor, zone: row.zone }],
    };

    if (row.status !== "paid" || row.cancelled_at) {
      await client.query("rollback");
      const cancelled = row.status === "cancelled" || Boolean(row.cancelled_at);
      res.status(400).json({
        error: cancelled ? "Ticket cancelled" : "Ticket is not paid",
        result: cancelled ? "cancelled" : "not_paid",
        booking,
      });
      return;
    }

    if (row.used_at) {
      await client.query("rollback");
      res.status(409).json({
        error: "Ticket already used",
        result: "already_used",
        booking,
      });
      return;
    }

    const { rows: updated } = await client.query(
      `update booking_seats set used_at = now() where id = $1
       returning used_at`,
      [row.booking_seat_id]
    );
    await client.query("commit");

    res.json({
      result: "ok",
      booking: { ...booking, used_at: updated[0].used_at },
    });
  } catch (err) {
    await client.query("rollback");
    throw err;
  } finally {
    client.release();
  }
});
