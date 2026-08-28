import { Router } from "express";
import { pool } from "../db/pool.js";

export const eventsRouter = Router();

eventsRouter.get("/", async (req, res) => {
  const { status, format } = req.query;

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (typeof status === "string") {
    params.push(status);
    conditions.push(`status = $${params.length}`);
  }
  if (typeof format === "string") {
    params.push(format);
    conditions.push(`format = $${params.length}`);
  }

  const where = conditions.length ? `where ${conditions.join(" and ")}` : "";

  const { rows } = await pool.query(
    `select e.id, e.slug, e.title, e.description, e.format, e.venue, e.address, e.event_date, e.event_time,
            e.image_url, e.tag_variant, e.status,
            (select min(z.price_krw) from seat_zones z where z.event_id = e.id) as min_price_krw
     from events e
     ${where}
     order by e.event_date asc, e.event_time asc`,
    params
  );

  res.json(rows);
});

eventsRouter.get("/:slug", async (req, res) => {
  const { slug } = req.params;

  const { rows: eventRows } = await pool.query(
    `select id, slug, title, description, format, venue, address, event_date, event_time,
            image_url, tag_variant, status
     from events where slug = $1`,
    [slug]
  );
  const event = eventRows[0];
  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  const { rows: zones } = await pool.query(
    `select id, name, price_krw, sort_order from seat_zones
     where event_id = $1 order by sort_order asc`,
    [event.id]
  );

  const { rows: seats } = await pool.query(
    `select
       s.id,
       s.row_label,
       s.seat_number,
       s.zone_id,
       s.floor,
       s.block_index,
       (
         select b.status
         from booking_seats bs
         join bookings b on b.id = bs.booking_id
         where bs.seat_id = s.id and b.status in ('pending_payment', 'paid') and bs.cancelled_at is null
         order by b.created_at desc
         limit 1
       ) as booking_status
     from seats s
     where s.event_id = $1
     order by s.floor asc, s.row_label::int asc, s.block_index asc, s.seat_number asc`,
    [event.id]
  );

  res.json({
    ...event,
    zones,
    seats: seats.map((s) => ({
      id: s.id,
      row: s.row_label,
      number: s.seat_number,
      zoneId: s.zone_id,
      floor: s.floor,
      blockIndex: s.block_index,
      status: s.booking_status ? "taken" : "available",
    })),
  });
});
