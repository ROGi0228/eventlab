import type { PoolClient } from "pg";
import { pool } from "./pool.js";

export async function getTakenSeatIds(eventId: string): Promise<string[]> {
  const { rows } = await pool.query<{ seat_id: string }>(
    `select distinct bs.seat_id
     from booking_seats bs
     join bookings b on b.id = bs.booking_id
     where b.event_id = $1 and b.status in ('pending_payment', 'paid') and bs.cancelled_at is null`,
    [eventId]
  );
  return rows.map((r) => r.seat_id);
}

/**
 * Locks the given seat rows (serializing concurrent booking attempts on the
 * same seats) and returns the subset that already has an active booking.
 * Must be called inside a transaction; caller commits/rolls back.
 */
export async function lockSeatsAndFindTaken(
  client: PoolClient,
  seatIds: string[]
): Promise<string[]> {
  if (seatIds.length === 0) return [];

  await client.query(`select id from seats where id = any($1::uuid[]) order by id for update`, [
    seatIds,
  ]);

  const { rows } = await client.query<{ seat_id: string }>(
    `select distinct bs.seat_id
     from booking_seats bs
     join bookings b on b.id = bs.booking_id
     where bs.seat_id = any($1::uuid[]) and b.status in ('pending_payment', 'paid') and bs.cancelled_at is null`,
    [seatIds]
  );
  return rows.map((r) => r.seat_id);
}
