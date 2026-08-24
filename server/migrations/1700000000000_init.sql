-- EventLab: initial schema
-- events, price zones, seats, bookings

-- Up Migration

create extension if not exists "pgcrypto";

create table events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text not null default '',
  format text not null check (format in ('standup', 'concert', 'training')),
  venue text not null,
  event_date date not null,
  event_time time not null,
  image_url text,
  tag_variant text not null default 'dark' check (tag_variant in ('dark', 'accent')),
  status text not null default 'upcoming' check (status in ('upcoming', 'past', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table seat_zones (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  name text not null,
  price_krw integer not null check (price_krw >= 0),
  sort_order integer not null default 0
);

create table seats (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  zone_id uuid not null references seat_zones(id) on delete restrict,
  row_label text not null,
  seat_number integer not null,
  unique (event_id, row_label, seat_number)
);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete restrict,
  customer_name text not null,
  contact text,
  total_price_krw integer not null check (total_price_krw >= 0),
  status text not null default 'pending_payment' check (status in ('pending_payment', 'paid', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paid_at timestamptz,
  cancelled_at timestamptz
);

create table booking_seats (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  seat_id uuid not null references seats(id) on delete restrict
);

create index idx_seat_zones_event on seat_zones(event_id);
create index idx_seats_event on seats(event_id);
create index idx_bookings_event on bookings(event_id);
create index idx_bookings_status on bookings(status);
create index idx_booking_seats_booking on booking_seats(booking_id);
create index idx_booking_seats_seat on booking_seats(seat_id);

-- A seat can appear in many booking_seats rows over time (once per booking attempt),
-- but only one *active* (pending_payment/paid) booking may hold it at once.
-- That invariant is enforced in application code inside a transaction
-- (SELECT ... FOR UPDATE the seats, then verify no active booking already holds them).

-- Down Migration

drop table if exists booking_seats;
drop table if exists bookings;
drop table if exists seats;
drop table if exists seat_zones;
drop table if exists events;
