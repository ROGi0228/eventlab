import type { PoolClient } from "pg";
import { expandBlock, type HallLayoutDefinition } from "./layouts.js";

export async function applyHallLayout(
  client: PoolClient,
  eventId: string,
  layoutId: string,
  prices: Record<string, number>
) {
  const { rows: layoutRows } = await client.query<{ definition: HallLayoutDefinition }>(
    `select definition from hall_layouts where id = $1`,
    [layoutId]
  );
  const definition = layoutRows[0]?.definition;
  if (!definition) {
    throw new Error("Hall layout not found");
  }

  await client.query(`delete from seats where event_id = $1`, [eventId]);
  await client.query(`delete from seat_zones where event_id = $1`, [eventId]);

  const zoneIds = new Map<string, string>();
  for (const [i, zone] of definition.zones.entries()) {
    const price = Number(prices[zone.name] ?? 0);
    if (!Number.isFinite(price) || price < 0) {
      throw new Error(`Invalid price for zone ${zone.name}`);
    }
    const { rows } = await client.query<{ id: string }>(
      `insert into seat_zones (event_id, name, price_krw, sort_order)
       values ($1, $2, $3, $4) returning id`,
      [eventId, zone.name, price, i]
    );
    zoneIds.set(zone.name, rows[0].id);
  }

  const values: string[] = [];
  const params: unknown[] = [];

  for (const floor of definition.floors) {
    for (const row of floor.rows) {
      const zoneId = zoneIds.get(row.zone);
      if (!zoneId) throw new Error(`Unknown zone ${row.zone} in row ${row.label}`);
      for (const [blockIndex, span] of row.blocks.entries()) {
        for (const seatNumber of expandBlock(span[0], span[1])) {
          params.push(eventId, zoneId, row.label, seatNumber, floor.index, blockIndex);
          const n = params.length;
          values.push(
            `($${n - 5}, $${n - 4}, $${n - 3}, $${n - 2}, $${n - 1}, $${n})`
          );
        }
      }
    }
  }

  if (values.length === 0) {
    throw new Error("Hall layout has no seats");
  }

  await client.query(
    `insert into seats (event_id, zone_id, row_label, seat_number, floor, block_index)
     values ${values.join(",")}`,
    params
  );

  await client.query(`update events set hall_layout_id = $1, updated_at = now() where id = $2`, [
    layoutId,
    eventId,
  ]);
}
