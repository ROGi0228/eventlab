-- Row labels are now per-floor sequential numbers (restart at 1 on each floor),
-- so the old (event_id, row_label, seat_number) uniqueness no longer holds
-- across floors — floor must be part of the key.

-- Up Migration

alter table seats drop constraint seats_event_id_row_label_seat_number_key;
alter table seats add constraint seats_event_id_floor_row_label_seat_number_key
  unique (event_id, floor, row_label, seat_number);

-- Down Migration

alter table seats drop constraint seats_event_id_floor_row_label_seat_number_key;
alter table seats add constraint seats_event_id_row_label_seat_number_key
  unique (event_id, row_label, seat_number);
