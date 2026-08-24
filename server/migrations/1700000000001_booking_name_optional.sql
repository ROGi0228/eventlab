-- Customer name isn't captured in the booking UI yet — it's clarified manually
-- in the Telegram handoff (stage 4) and can be filled in later via the admin panel.

-- Up Migration

alter table bookings alter column customer_name drop not null;

-- Down Migration

alter table bookings alter column customer_name set not null;
