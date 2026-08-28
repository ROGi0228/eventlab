-- Cancelling a seat should keep its history (guest name, ticket code, seat
-- info) visible for the record, only invalidate it — not delete the row.
-- Replaces the DELETE-based per-seat cancellation with a soft cancelled_at
-- marker, matching how a whole booking is cancelled (status flag, no data
-- loss) instead of wiping the row.

-- Up Migration

alter table booking_seats add column cancelled_at timestamptz;

-- Down Migration

alter table booking_seats drop column if exists cancelled_at;
