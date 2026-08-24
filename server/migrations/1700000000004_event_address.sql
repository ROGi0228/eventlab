-- Optional street address for event venues.

-- Up Migration

alter table events add column if not exists address text;

-- Down Migration

alter table events drop column if exists address;
