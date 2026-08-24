import { Router } from "express";
import { pool } from "../../db/pool.js";
import { requireAdmin } from "../../middleware/adminAuth.js";
import { generateTicketCode, ticketQrPayload, toQrDataUrl } from "../../tickets.js";

export const adminBookingsRouter = Router();
adminBookingsRouter.use(requireAdmin);

const SORT_COLUMNS: Record<string, string> = {
  created_at: "b.created_at",
  event_date: "e.event_date, e.event_time",
  status: "b.status",
  total_price: "b.total_price_krw",
};

const BOOKING_SELECT = `b.id, b.status, b.customer_name, b.contact, b.total_price_krw,
            b.created_at, b.paid_at, b.cancelled_at, b.ticket_code, b.used_at,
            e.id as event_id, e.slug as event_slug, e.title as event_title,
            e.event_date, e.event_time, e.venue, e.address, e.ticket_template_url,
            (select count(distinct s.floor) from seats s where s.event_id = e.id) > 1 as has_floors,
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
            ) as seats`;

adminBookingsRouter.get("/", async (req, res) => {
  const { search, status, sortBy, sortOrder } = req.query as Record<string, string | undefined>;

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (status) {
    params.push(status);
    conditions.push(`b.status = $${params.length}`);
  }

  if (search?.trim()) {
    params.push(`%${search.trim()}%`);
    const p = params.length;
    conditions.push(`(
      coalesce(b.customer_name, '') ilike $${p}
      or coalesce(b.contact, '') ilike $${p}
      or e.title ilike $${p}
      or exists (
        select 1 from booking_seats bs2
        join seats s2 on s2.id = bs2.seat_id
        where bs2.booking_id = b.id
          and (s2.row_label || s2.seat_number::text) ilike $${p}
      )
    )`);
  }

  const where = conditions.length ? `where ${conditions.join(" and ")}` : "";
  const orderColumn = SORT_COLUMNS[sortBy ?? ""] ?? SORT_COLUMNS.created_at;
  const direction = sortOrder === "asc" ? "asc" : "desc";

  const { rows } = await pool.query(
    `select ${BOOKING_SELECT}
     from bookings b
     join events e on e.id = b.event_id
     ${where}
     order by ${orderColumn} ${direction}`,
    params
  );

  res.json(rows);
});

adminBookingsRouter.get("/:id/ticket", async (req, res) => {
  const { id } = req.params;

  const { rows } = await pool.query(
    `select ${BOOKING_SELECT}
     from bookings b
     join events e on e.id = b.event_id
     where b.id = $1`,
    [id]
  );
  const booking = rows[0];
  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }
  if (booking.status !== "paid" || !booking.ticket_code) {
    res.status(409).json({ error: "Ticket is only available for paid bookings" });
    return;
  }

  const qrDataUrl = await toQrDataUrl(ticketQrPayload(booking.ticket_code));
  res.json({ ...booking, qrDataUrl });
});

adminBookingsRouter.patch("/:id", async (req, res) => {
  const { id } = req.params;
  const { status, customerName } = req.body as {
    status?: "paid" | "cancelled" | "pending_payment";
    customerName?: string;
  };

  if (!status || !["paid", "cancelled", "pending_payment"].includes(status)) {
    res.status(400).json({ error: "Invalid status" });
    return;
  }

  const guestName = customerName?.trim() ?? "";
  if (status === "paid" && !guestName) {
    res.status(400).json({ error: "Укажите имя гостя перед выпуском билета" });
    return;
  }

  const setTimestamp =
    status === "paid"
      ? ", paid_at = now(), cancelled_at = null, used_at = null, ticket_code = coalesce(ticket_code, $3), ticket_issued_at = coalesce(ticket_issued_at, now()), customer_name = $4"
      : status === "cancelled"
        ? ", cancelled_at = now()"
        : ", paid_at = null, cancelled_at = null";

  const params: unknown[] = [status, id];
  if (status === "paid") {
    params.push(generateTicketCode());
    params.push(guestName);
  }

  const { rows } = await pool.query(
    `update bookings set status = $1, updated_at = now() ${setTimestamp} where id = $2
     returning id, event_id, status, ticket_code, used_at, customer_name`,
    params
  );
  const booking = rows[0];
  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  const io = req.app.get("io");
  if (io) {
    if (status === "cancelled") {
      const { rows: seatRows } = await pool.query(
        `select seat_id from booking_seats where booking_id = $1`,
        [id]
      );
      for (const s of seatRows) {
        io.to(`event:${booking.event_id}`).emit("seat-released", { seatId: s.seat_id });
      }
    } else if (status === "paid") {
      const { rows: seatRows } = await pool.query(
        `select seat_id from booking_seats where booking_id = $1`,
        [id]
      );
      io.to(`event:${booking.event_id}`).emit("seats-taken", {
        seatIds: seatRows.map((s: { seat_id: string }) => s.seat_id),
      });
    }
  }

  res.json(booking);
});
