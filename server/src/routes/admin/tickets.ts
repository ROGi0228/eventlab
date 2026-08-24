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
      `select b.id, b.status, b.customer_name, b.contact, b.total_price_krw,
              b.ticket_code, b.used_at, b.paid_at,
              e.title as event_title, e.event_date, e.event_time, e.venue,
              coalesce(
                (
                  select json_agg(
                    json_build_object('row', s.row_label, 'number', s.seat_number, 'zone', z.name, 'floor', s.floor)
                    order by s.floor, s.row_label, s.seat_number
                  )
                  from booking_seats bs
                  join seats s on s.id = bs.seat_id
                  join seat_zones z on z.id = s.zone_id
                  where bs.booking_id = b.id
                ),
                '[]'
              ) as seats
       from bookings b
       join events e on e.id = b.event_id
       where b.ticket_code = $1
       for update of b`,
      [code]
    );

    const booking = rows[0];
    if (!booking) {
      await client.query("rollback");
      res.status(404).json({ error: "Ticket not found", result: "not_found" });
      return;
    }

    if (booking.status !== "paid") {
      await client.query("rollback");
      res.status(400).json({
        error: booking.status === "cancelled" ? "Ticket cancelled" : "Ticket is not paid",
        result: booking.status === "cancelled" ? "cancelled" : "not_paid",
        booking,
      });
      return;
    }

    if (booking.used_at) {
      await client.query("rollback");
      res.status(409).json({
        error: "Ticket already used",
        result: "already_used",
        booking,
      });
      return;
    }

    const { rows: updated } = await client.query(
      `update bookings set used_at = now(), updated_at = now() where id = $1
       returning used_at`,
      [booking.id]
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
