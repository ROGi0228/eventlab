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
            b.created_at, b.paid_at, b.cancelled_at,
            e.id as event_id, e.slug as event_slug, e.title as event_title,
            e.event_date, e.event_time, e.venue, e.address, e.ticket_template_url,
            (select count(distinct s.floor) from seats s where s.event_id = e.id) > 1 as has_floors,
            coalesce(
              (
                select json_agg(
                  json_build_object(
                    'bookingSeatId', bs.id,
                    'row', s.row_label, 'number', s.seat_number, 'zone', z.name, 'floor', s.floor,
                    'guestName', bs.guest_name, 'usedAt', bs.used_at, 'cancelledAt', bs.cancelled_at
                  )
                  order by s.floor, s.row_label::int, s.seat_number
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
    if (!status) {
      conditions.push(`b.status != 'cancelled'`);
    }
    params.push(`%${search.trim()}%`);
    const p = params.length;
    conditions.push(`(
      coalesce(b.customer_name, '') ilike $${p}
      or coalesce(b.contact, '') ilike $${p}
      or e.title ilike $${p}
      or exists (
        select 1 from booking_seats bs2
        join seats s2 on s2.id = bs2.seat_id
        join seat_zones z2 on z2.id = s2.zone_id
        where bs2.booking_id = b.id
          and (
            s2.row_label ilike $${p}
            or s2.seat_number::text ilike $${p}
            or z2.name ilike $${p}
            or s2.floor::text ilike $${p}
            or ('Ряд ' || s2.row_label || ' Место ' || s2.seat_number::text || ' Сектор ' || z2.name) ilike $${p}
            or ('Этаж ' || s2.floor::text || ' Сектор ' || z2.name || ' Ряд ' || s2.row_label || ' Место ' || s2.seat_number::text) ilike $${p}
            or concat_ws(' ', s2.floor::text, z2.name, s2.row_label, s2.seat_number::text) ilike $${p}
          )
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

adminBookingsRouter.get("/:id/tickets", async (req, res) => {
  const { id } = req.params;

  const { rows } = await pool.query(
    `select
       b.id as booking_id, b.status,
       e.slug as event_slug, e.title as event_title, e.event_date, e.event_time,
       e.venue, e.address, e.ticket_template_url,
       (select count(distinct s2.floor) from seats s2 where s2.event_id = e.id) > 1 as has_floors,
       bs.guest_name, bs.ticket_code, bs.used_at,
       s.row_label as row, s.seat_number as number, s.floor, z.name as zone
     from bookings b
     join events e on e.id = b.event_id
     join booking_seats bs on bs.booking_id = b.id
     join seats s on s.id = bs.seat_id
     join seat_zones z on z.id = s.zone_id
     where b.id = $1 and bs.cancelled_at is null
     order by s.floor, s.row_label::int, s.seat_number`,
    [id]
  );

  if (rows.length === 0) {
    const { rows: bookingRows } = await pool.query(`select 1 from bookings where id = $1`, [id]);
    res.status(bookingRows.length ? 409 : 404).json({
      error: bookingRows.length ? "Tickets are only available for paid bookings" : "Booking not found",
    });
    return;
  }
  if (rows[0].status !== "paid") {
    res.status(409).json({ error: "Tickets are only available for paid bookings" });
    return;
  }

  const tickets = await Promise.all(
    rows.map(async (r) => ({
      bookingId: r.booking_id,
      eventSlug: r.event_slug,
      eventTitle: r.event_title,
      eventDate: r.event_date,
      eventTime: r.event_time,
      venue: r.venue,
      address: r.address,
      ticketTemplateUrl: r.ticket_template_url,
      hasFloors: r.has_floors,
      seat: { row: r.row, number: r.number, floor: r.floor, zone: r.zone },
      guestName: r.guest_name as string | null,
      ticketCode: r.ticket_code as string | null,
      usedAt: r.used_at as string | null,
      qrDataUrl: r.ticket_code ? await toQrDataUrl(ticketQrPayload(r.ticket_code)) : null,
    }))
  );

  res.json(tickets);
});

adminBookingsRouter.post("/:id/cancel-seats", async (req, res) => {
  const { id } = req.params;
  const { bookingSeatIds } = req.body as { bookingSeatIds?: string[] };

  if (!Array.isArray(bookingSeatIds) || bookingSeatIds.length === 0) {
    res.status(400).json({ error: "bookingSeatIds must be a non-empty array" });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("begin");

    const { rows: bookingRows } = await client.query<{ id: string; event_id: string; status: string }>(
      `select id, event_id, status from bookings where id = $1 for update`,
      [id]
    );
    const booking = bookingRows[0];
    if (!booking) {
      await client.query("rollback");
      res.status(404).json({ error: "Booking not found" });
      return;
    }
    if (booking.status === "cancelled") {
      await client.query("rollback");
      res.status(400).json({ error: "Бронь уже отменена" });
      return;
    }

    const { rows: cancelledRows } = await client.query<{ booking_seat_id: string; seat_id: string }>(
      `update booking_seats set cancelled_at = now()
       where booking_id = $1 and id = any($2::uuid[]) and cancelled_at is null
       returning id as booking_seat_id, seat_id`,
      [id, bookingSeatIds]
    );
    if (cancelledRows.length === 0) {
      await client.query("rollback");
      res.status(404).json({ error: "Места не найдены в этой брони" });
      return;
    }

    const { rows: activeRows } = await client.query<{ price_krw: number }>(
      `select z.price_krw
       from booking_seats bs
       join seats s on s.id = bs.seat_id
       join seat_zones z on z.id = s.zone_id
       where bs.booking_id = $1 and bs.cancelled_at is null`,
      [id]
    );
    const count = activeRows.length;
    const total = activeRows.reduce((sum, r) => sum + Number(r.price_krw), 0);

    let nextStatus = booking.status;
    if (count === 0) {
      nextStatus = "cancelled";
      await client.query(
        `update bookings set status = 'cancelled', cancelled_at = now(), total_price_krw = 0, updated_at = now()
         where id = $1`,
        [id]
      );
    } else {
      await client.query(
        `update bookings set total_price_krw = $1, updated_at = now() where id = $2`,
        [total, id]
      );
    }

    await client.query("commit");

    const io = req.app.get("io");
    if (io) {
      for (const r of cancelledRows) {
        io.to(`event:${booking.event_id}`).emit("seat-released", { seatId: r.seat_id });
      }
      io.to("admin-bookings").emit("bookings-changed");
    }

    res.json({
      id: booking.id,
      status: nextStatus,
      remainingSeats: count,
      totalPriceKrw: total,
      cancelledBookingSeatIds: cancelledRows.map((r) => r.booking_seat_id),
    });
  } catch (err) {
    await client.query("rollback");
    throw err;
  } finally {
    client.release();
  }
});

adminBookingsRouter.patch("/:id", async (req, res) => {
  const { id } = req.params;
  const { status, guestNames } = req.body as {
    status?: "paid" | "cancelled" | "pending_payment";
    guestNames?: string[];
  };

  if (!status || !["paid", "cancelled", "pending_payment"].includes(status)) {
    res.status(400).json({ error: "Invalid status" });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("begin");

    let booking: { id: string; event_id: string; status: string; customer_name: string | null } | undefined;

    if (status === "paid") {
      const { rows: seatRows } = await client.query<{ id: string }>(
        `select bs.id
         from booking_seats bs
         join seats s on s.id = bs.seat_id
         where bs.booking_id = $1 and bs.cancelled_at is null
         order by s.floor, s.row_label::int, s.seat_number`,
        [id]
      );

      if (seatRows.length === 0) {
        await client.query("rollback");
        res.status(404).json({ error: "Booking not found" });
        return;
      }

      const names = (guestNames ?? []).map((n) => n.trim());
      if (names.length !== seatRows.length || names.some((n) => !n)) {
        await client.query("rollback");
        res.status(400).json({
          error:
            seatRows.length === 1
              ? "Укажите имя гостя перед выпуском билета"
              : `Укажите имя гостя для каждого места (${seatRows.length})`,
        });
        return;
      }

      for (const [i, seatRow] of seatRows.entries()) {
        await client.query(
          `update booking_seats
           set guest_name = $1,
               ticket_code = coalesce(ticket_code, $2),
               ticket_issued_at = coalesce(ticket_issued_at, now()),
               used_at = null
           where id = $3`,
          [names[i], generateTicketCode(), seatRow.id]
        );
      }

      const { rows } = await client.query(
        `update bookings
         set status = 'paid', updated_at = now(), paid_at = now(), cancelled_at = null, customer_name = $1
         where id = $2
         returning id, event_id, status, customer_name`,
        [names.join(", "), id]
      );
      booking = rows[0];
    } else {
      const setTimestamp =
        status === "cancelled" ? ", cancelled_at = now(), total_price_krw = 0" : ", paid_at = null, cancelled_at = null";
      const { rows } = await client.query(
        `update bookings set status = $1, updated_at = now() ${setTimestamp} where id = $2
         returning id, event_id, status, customer_name`,
        [status, id]
      );
      booking = rows[0];
      if (booking && status === "cancelled") {
        await client.query(
          `update booking_seats set cancelled_at = now() where booking_id = $1 and cancelled_at is null`,
          [id]
        );
      }
    }

    if (!booking) {
      await client.query("rollback");
      res.status(404).json({ error: "Booking not found" });
      return;
    }

    await client.query("commit");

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
      io.to("admin-bookings").emit("bookings-changed");
    }

    res.json(booking);
  } catch (err) {
    await client.query("rollback");
    throw err;
  } finally {
    client.release();
  }
});
