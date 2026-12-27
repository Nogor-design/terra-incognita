create schema if not exists extensions;
create extension if not exists postgis with schema extensions;
create table if not exists public.survey_cells (
  cell text primary key check (cell ~ '^[A-H](0[1-9]|1[0-4])$'),
  region text not null,
  elevation int not null,
  relief int not null,
  area extensions.geometry(Polygon,4326) not null
);
create index if not exists survey_cell_area_gist on public.survey_cells using gist(area);
create table if not exists public.survey_runs (
  stamp date primary key,
  payload jsonb not null check(jsonb_array_length(payload->'results')=112 and payload->>'stamp'=stamp::text)
);
alter table public.survey_cells enable row level security;
alter table public.survey_runs enable row level security;
revoke all on public.survey_cells, public.survey_runs from public, anon, authenticated;
grant select on public.survey_cells, public.survey_runs to anon, authenticated;
create policy "Read published rectangles" on public.survey_cells for select to anon,authenticated using(true);
create policy "Read public aggregates" on public.survey_runs for select to anon,authenticated using(true);
grant insert,update,select on public.survey_cells, public.survey_runs to service_role;
