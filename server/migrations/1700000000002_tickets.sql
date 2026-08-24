-- Unique ticket token for paid bookings, plus scan/used timestamp for entry control.

-- Up Migration

alter table bookings
  add column ticket_code text unique,
  add column ticket_issued_at timestamptz,
  add column used_at timestamptz;

-- Down Migration

alter table bookings
  drop column if exists used_at,
  drop column if exists ticket_issued_at,
  drop column if exists ticket_code;
