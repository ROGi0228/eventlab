import { pool } from "./pool.js";
import { applyHallLayout } from "../hall/applyLayout.js";
import { MEMORIAL_HALL_LAYOUT } from "../hall/layouts.js";

const GURAM = {
  slug: "guram-amaryan",
  format: "standup" as const,
  tagVariant: "accent" as const,
  title: "Гурам Амарян — «Базар»",
  description:
    "«Базар» — это новый сольный стендап-концерт комика Гурама Амаряна, посвященный повседневной жизни, семье, отношениям и знакомым каждому ситуациям.",
  venue: "인촌기념관 (고려대학교)",
  address: "서울시, 서울특별시 성북구 안암로 145",
  eventDate: "2026-10-03",
  eventTime: "20:00",
  imageUrl: "/gallery/poster-guram-amaryan.jpg",
  ticketTemplateUrl: "/tickets/guram-amaryan.jpg",
  prices: {
    VIP: 149000,
    "Сектор A": 129000,
    "Сектор B": 89000,
    "Сектор C": 69000,
  },
};

type PastSeed = {
  slug: string;
  format: "standup" | "concert" | "training";
  title: string;
  venue: string;
  eventDate: string;
  eventTime: string;
  imageUrl: string;
};

const PAST: PastSeed[] = [
  {
    slug: "orlov-zvezda",
    format: "standup",
    title: "Сергей Орлов — «Звезда»",
    venue: "Анчхон мемориал холл, Korea University, Сеул",
    eventDate: "2026-03-07",
    eventTime: "19:00",
    imageUrl: "/gallery/poster-orlov-zvezda.png",
  },
  {
    slug: "orlov-perehodny-vozrast",
    format: "standup",
    title: "Сергей Орлов — «Переходный возраст» (спецгость Вероника Ким)",
    venue: "Sky Art Hall, Сеул",
    eventDate: "2026-03-14",
    eventTime: "20:00",
    imageUrl: "/gallery/poster-orlov-perehodny-vozrast.jpg",
  },
  {
    slug: "abramov-hihanki-da-hahanki",
    format: "standup",
    title: "Иван Абрамов — «Хиханьки да хаханьки»",
    venue: "Sky Art Hall, Сеул",
    eventDate: "2026-07-25",
    eventTime: "19:00",
    imageUrl: "/gallery/poster-abramov.jpg",
  },
  {
    slug: "bakr-korea",
    format: "concert",
    title: "BAKR — первый сольный концерт «Korea»",
    venue: "EXPO Grand Park, Кёнджу",
    eventDate: "2025-08-23",
    eventTime: "19:00",
    imageUrl: "/gallery/poster-bakr.png",
  },
  {
    slug: "dedishchev-chabdarov-seoul",
    format: "standup",
    title: "Павел Дедищев и Расул Чабдаров",
    venue: "Инчхон мемориал холл, Korea University, Сеул",
    eventDate: "2025-12-27",
    eventTime: "20:00",
    imageUrl: "/gallery/poster-dedishchev-chabdarov.jpg",
  },
];

async function seed() {
  const client = await pool.connect();
  try {
    await client.query("begin");

    await client.query("delete from booking_seats");
    await client.query("delete from bookings");
    await client.query("delete from seats");
    await client.query("delete from seat_zones");
    await client.query("delete from events");

    const { rows: layoutRows } = await client.query<{ id: string }>(
      `insert into hall_layouts (slug, name, definition)
       values ('memorial-hall-2f', 'Мемориальный холл — 2 этажа', $1::jsonb)
       on conflict (slug) do update set
         name = excluded.name,
         definition = excluded.definition
       returning id`,
      [JSON.stringify(MEMORIAL_HALL_LAYOUT)]
    );
    const layoutId = layoutRows[0].id;

    const { rows: eventRows } = await client.query<{ id: string }>(
      `insert into events (slug, title, description, format, venue, address, event_date, event_time, image_url, ticket_template_url, tag_variant, status)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'upcoming')
       returning id`,
      [
        GURAM.slug,
        GURAM.title,
        GURAM.description,
        GURAM.format,
        GURAM.venue,
        GURAM.address,
        GURAM.eventDate,
        GURAM.eventTime,
        GURAM.imageUrl,
        GURAM.ticketTemplateUrl,
        GURAM.tagVariant,
      ]
    );

    await applyHallLayout(client, eventRows[0].id, layoutId, GURAM.prices);

    for (const e of PAST) {
      await client.query(
        `insert into events (slug, title, description, format, venue, event_date, event_time, image_url, tag_variant, status)
         values ($1, $2, '', $3, $4, $5, $6, $7, 'dark', 'past')`,
        [e.slug, e.title, e.format, e.venue, e.eventDate, e.eventTime, e.imageUrl]
      );
    }

    await client.query("commit");
    console.log(`Seeded Guram Amaryan (memorial hall layout) and ${PAST.length} past events.`);
  } catch (err) {
    await client.query("rollback");
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
