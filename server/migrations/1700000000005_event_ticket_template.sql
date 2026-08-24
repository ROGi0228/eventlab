-- Per-event ticket artwork. QR and booking details overlay the blank panel.

-- Up Migration

alter table events add column if not exists ticket_template_url text;

-- Down Migration

alter table events drop column if exists ticket_template_url;
