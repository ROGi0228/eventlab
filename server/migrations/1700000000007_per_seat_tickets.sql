-- Move ticket identity from the booking (one shared QR for the whole group)
-- to each individual seat (one named ticket per seat). Existing paid bookings
-- are backfilled so already-issued QR codes keep working: the first seat
-- (canonical floor/row/number order) inherits the booking's existing
-- ticket_code, ticket_issued_at and used_at; any additional seats in that
-- booking get freshly generated ticket codes with no guest name yet.

-- Up Migration

alter table booking_seats
  add column guest_name text,
  add column ticket_code text,
  add column ticket_issued_at timestamptz,
  add column used_at timestamptz;

create unique index booking_seats_ticket_code_key on booking_seats (ticket_code) where ticket_code is not null;

with ranked as (
  select
    bs.id as booking_seat_id,
    b.id as booking_id,
    b.ticket_code,
    b.ticket_issued_at,
    b.used_at,
    b.customer_name,
    row_number() over (
      partition by b.id
      order by s.floor, (s.row_label)::int, s.seat_number
    ) as seat_rank
  from booking_seats bs
  join bookings b on b.id = bs.booking_id
  join seats s on s.id = bs.seat_id
  where b.status = 'paid' and b.ticket_code is not null
)
update booking_seats bs
set
  guest_name = ranked.customer_name,
  ticket_code = case when ranked.seat_rank = 1 then ranked.ticket_code else encode(gen_random_bytes(18), 'base64') end,
  ticket_issued_at = ranked.ticket_issued_at,
  used_at = case when ranked.seat_rank = 1 then ranked.used_at else null end
from ranked
where bs.id = ranked.booking_seat_id;

-- base64 (not base64url) from gen_random_bytes can contain '+', '/', '=' which
-- are fine in a QR payload but awkward in a URL; normalize to base64url like
-- the app's own generateTicketCode() does.
update booking_seats
set ticket_code = translate(rtrim(ticket_code, '='), '+/', '-_')
where ticket_code is not null;

alter table bookings
  drop column if exists ticket_code,
  drop column if exists ticket_issued_at,
  drop column if exists used_at;

-- Down Migration

alter table bookings
  add column ticket_code text unique,
  add column ticket_issued_at timestamptz,
  add column used_at timestamptz;

update bookings b
set
  ticket_code = first_seat.ticket_code,
  ticket_issued_at = first_seat.ticket_issued_at,
  used_at = first_seat.used_at
from (
  select distinct on (bs.booking_id)
    bs.booking_id, bs.ticket_code, bs.ticket_issued_at, bs.used_at
  from booking_seats bs
  join seats s on s.id = bs.seat_id
  order by bs.booking_id, s.floor, (s.row_label)::int, s.seat_number
) first_seat
where b.id = first_seat.booking_id;

drop index if exists booking_seats_ticket_code_key;

alter table booking_seats
  drop column if exists used_at,
  drop column if exists ticket_issued_at,
  drop column if exists ticket_code,
  drop column if exists guest_name;
