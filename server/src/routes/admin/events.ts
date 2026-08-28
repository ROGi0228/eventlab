import { Router } from "express";
import { pool } from "../../db/pool.js";
import { requireAdmin } from "../../middleware/adminAuth.js";
import { applyHallLayout } from "../../hall/applyLayout.js";

export const adminEventsRouter = Router();
adminEventsRouter.use(requireAdmin);

type SeatingConfig = {
  hallLayoutId?: string;
  prices?: Record<string, number>;
};

type EventBody = {
  title?: string;
  description?: string;
  format?: "standup" | "concert" | "training";
  venue?: string;
  address?: string | null;
  eventDate?: string;
  eventTime?: string;
  imageUrl?: string | null;
  ticketTemplateUrl?: string | null;
  tagVariant?: "dark" | "accent";
  status?: "upcoming" | "past" | "cancelled";
  seating?: SeatingConfig;
};

function validateBase(body: EventBody): string | null {
  if (!body.title?.trim()) return "title is required";
  if (!body.format || !["standup", "concert", "training"].includes(body.format))
    return "format is invalid";
  if (!body.venue?.trim()) return "venue is required";
  if (!body.eventDate) return "eventDate is required";
  if (!body.eventTime) return "eventTime is required";
  if (!body.tagVariant || !["dark", "accent"].includes(body.tagVariant))
    return "tagVariant is invalid";
  if (!body.status || !["upcoming", "past", "cancelled"].includes(body.status))
    return "status is invalid";
  return null;
}

function seatingError(seating: SeatingConfig | undefined, required: boolean): string | null {
  if (!seating) return required ? "Выберите схему зала" : null;
  if (!seating.hallLayoutId) return "Выберите схему зала";
  return null;
}

adminEventsRouter.get("/", async (_req, res) => {
  const { rows } = await pool.query(`
    select e.id, e.slug, e.title, e.format, e.venue, e.event_date, e.event_time,
           e.image_url, e.tag_variant, e.status, e.hall_layout_id,
           (select min(z.price_krw) from seat_zones z where z.event_id = e.id) as min_price_krw,
           (select count(*) from seats s where s.event_id = e.id) as seat_count,
           (
             select count(*) from booking_seats bs
             join bookings b on b.id = bs.booking_id
             where b.event_id = e.id and b.status in ('pending_payment', 'paid') and bs.cancelled_at is null
           ) as booked_seat_count
    from events e
    order by e.event_date desc, e.event_time desc
  `);
  res.json(rows);
});

adminEventsRouter.get("/:id", async (req, res) => {
  const { id } = req.params;

  const { rows: eventRows } = await pool.query(`select * from events where id = $1`, [id]);
  const event = eventRows[0];
  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  const { rows: zones } = await pool.query(
    `select id, name, price_krw, sort_order from seat_zones where event_id = $1 order by sort_order`,
    [id]
  );

  const { rows: bookingCountRows } = await pool.query(
    `select count(*) from bookings where event_id = $1 and status in ('pending_payment', 'paid')`,
    [id]
  );
  const hasBookings = Number(bookingCountRows[0].count) > 0;

  res.json({ ...event, zones, hasBookings });
});

function slugify(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return `${base || "event"}-${Math.random().toString(36).slice(2, 7)}`;
}

adminEventsRouter.post("/", async (req, res) => {
  const body = req.body as EventBody;
  const validationError = validateBase(body) ?? seatingError(body.seating, true);
  if (validationError) {
    res.status(400).json({ error: validationError });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("begin");

    const slug = slugify(body.title!);
    const { rows: eventRows } = await client.query<{ id: string }>(
      `insert into events (slug, title, description, format, venue, address, event_date, event_time, image_url, ticket_template_url, tag_variant, status)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       returning id`,
      [
        slug,
        body.title!.trim(),
        body.description?.trim() ?? "",
        body.format,
        body.venue!.trim(),
        body.address?.trim() || null,
        body.eventDate,
        body.eventTime,
        body.imageUrl || null,
        body.ticketTemplateUrl || null,
        body.tagVariant,
        body.status,
      ]
    );
    const eventId = eventRows[0].id;

    await applyHallLayout(
      client,
      eventId,
      body.seating!.hallLayoutId!,
      body.seating!.prices ?? {}
    );

    await client.query("commit");
    res.status(201).json({ id: eventId, slug });
  } catch (err) {
    await client.query("rollback");
    throw err;
  } finally {
    client.release();
  }
});

adminEventsRouter.put("/:id", async (req, res) => {
  const { id } = req.params;
  const body = req.body as EventBody;
  const validationError = validateBase(body) ?? seatingError(body.seating, false);
  if (validationError) {
    res.status(400).json({ error: validationError });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("begin");

    const { rows: existingRows } = await client.query(`select id from events where id = $1`, [id]);
    if (!existingRows[0]) {
      await client.query("rollback");
      res.status(404).json({ error: "Event not found" });
      return;
    }

    await client.query(
      `update events set title = $1, description = $2, format = $3, venue = $4,
              address = $5, event_date = $6, event_time = $7, image_url = $8,
              ticket_template_url = $9, tag_variant = $10,
              status = $11, updated_at = now()
       where id = $12`,
      [
        body.title!.trim(),
        body.description?.trim() ?? "",
        body.format,
        body.venue!.trim(),
        body.address?.trim() || null,
        body.eventDate,
        body.eventTime,
        body.imageUrl || null,
        body.ticketTemplateUrl || null,
        body.tagVariant,
        body.status,
        id,
      ]
    );

    if (body.seating?.hallLayoutId) {
      const { rows: bookingCountRows } = await client.query(
        `select count(*) from bookings where event_id = $1 and status in ('pending_payment', 'paid')`,
        [id]
      );
      if (Number(bookingCountRows[0].count) > 0) {
        await client.query("rollback");
        res
          .status(409)
          .json({ error: "Нельзя изменить схему зала — у мероприятия уже есть брони" });
        return;
      }

      await applyHallLayout(client, id, body.seating.hallLayoutId, body.seating.prices ?? {});
    }

    await client.query("commit");
    res.json({ id });
  } catch (err) {
    await client.query("rollback");
    throw err;
  } finally {
    client.release();
  }
});

adminEventsRouter.delete("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const { rowCount } = await pool.query(`delete from events where id = $1`, [id]);
    if (rowCount === 0) {
      res.status(404).json({ error: "Event not found" });
      return;
    }
    res.status(204).send();
  } catch (err) {
    if (err instanceof Error && "code" in err && (err as { code?: string }).code === "23503") {
      res.status(409).json({
        error:
          "Нельзя удалить мероприятие с существующими бронями. Сначала отмените их или пометьте мероприятие отменённым.",
      });
      return;
    }
    throw err;
  }
});
