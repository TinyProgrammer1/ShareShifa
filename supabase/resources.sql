drop table if exists public.resources;

create table public.resources (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  name text not null,
  quantity integer not null default 1,
  unit text not null,
  condition text not null,
  certified boolean not null default false,
  available boolean not null default true,
  last_inspected date not null default current_date,
  price text,
  created_at timestamptz not null default now()
);

grant select, insert, update on table public.resources to anon, authenticated;
