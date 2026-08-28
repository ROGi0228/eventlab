import { Router } from "express";
import { pool } from "../db/pool.js";
import { lockSeatsAndFindTaken } from "../db/seats.js";

export const bookingsRouter = Router({ mergeParams: true });

type CreateBookingBody = {
  customerName?: string;
  contact?: string;
  seatIds?: string[];
};

bookingsRouter.post("/", async (req, res) => {
  const { slug } = req.params as { slug: string };
  const { customerName, contact, seatIds } = req.body as CreateBookingBody;

  if (!Array.isArray(seatIds) || seatIds.length === 0) {
    res.status(400).json({ error: "seatIds must be a non-empty array" });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("begin");

    const { rows: eventRows } = await client.query<{ id: string }>(
      `select id from events where slug = $1`,
      [slug]
    );
    const event = eventRows[0];
    if (!event) {
      await client.query("rollback");
      res.status(404).json({ error: "Event not found" });
      return;
    }

    const { rows: seatRows } = await client.query<{
      id: string;
      price_krw: number;
    }>(
      `select s.id, z.price_krw
       from seats s
       join seat_zones z on z.id = s.zone_id
       where s.event_id = $1 and s.id = any($2::uuid[])`,
      [event.id, seatIds]
    );
    if (seatRows.length !== seatIds.length) {
      await client.query("rollback");
      res.status(400).json({ error: "One or more seats do not belong to this event" });
      return;
    }

    const alreadyTaken = await lockSeatsAndFindTaken(client, seatIds);
    if (alreadyTaken.length > 0) {
      await client.query("rollback");
      res.status(409).json({ error: "Some seats are already booked", seatIds: alreadyTaken });
      return;
    }

    const totalPrice = seatRows.reduce((sum, s) => sum + s.price_krw, 0);

    const { rows: bookingRows } = await client.query<{ id: string }>(
      `insert into bookings (event_id, customer_name, contact, total_price_krw, status)
       values ($1, $2, $3, $4, 'pending_payment')
       returning id`,
      [event.id, customerName?.trim() || null, contact?.trim() || null, totalPrice]
    );
    const bookingId = bookingRows[0].id;

    for (const seatId of seatIds) {
      await client.query(
        `insert into booking_seats (booking_id, seat_id) values ($1, $2)`,
        [bookingId, seatId]
      );
    }

    await client.query("commit");

    const io = req.app.get("io");
    io?.to(`event:${event.id}`).emit("seats-taken", { seatIds });
    io?.to("admin-bookings").emit("bookings-changed");

    res.status(201).json({ id: bookingId, status: "pending_payment", totalPriceKrw: totalPrice });
  } catch (err) {
    await client.query("rollback");
    throw err;
  } finally {
    client.release();
  }
});
