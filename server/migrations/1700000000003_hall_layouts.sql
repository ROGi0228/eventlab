-- Named hall schemes stored as JSON templates. Events copy seats from a scheme.

-- Up Migration

create table hall_layouts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  definition jsonb not null,
  created_at timestamptz not null default now()
);

alter table events
  add column hall_layout_id uuid references hall_layouts(id) on delete set null;

alter table seats
  add column floor smallint not null default 1,
  add column block_index smallint not null default 0;

-- Down Migration

alter table seats drop column if exists block_index;
alter table seats drop column if exists floor;
alter table events drop column if exists hall_layout_id;
drop table if exists hall_layouts;
