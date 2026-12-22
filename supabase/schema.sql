-- Run this once in Supabase: SQL Editor > New query > paste > Run
create table if not exists public.agent_applications (
  id           bigint generated always as identity primary key,
  submitted_at timestamptz not null default now(),
  name         text not null,
  phone        text not null,
  email        text not null,
  area         text not null,
  markets      text[] not null,
  bicycle      text not null,
  experience   text not null,
  reason       text not null,
  guarantor    text not null
);

-- No policies are added, so the public keys cannot read or write this table.
-- The website saves with the secret key, which is allowed past this.
alter table public.agent_applications enable row level security;

-- Market list items and their fixed prices, edited in the admin panel (Market list tab).
create table if not exists public.market_items (
  name       text primary key,
  group_id   text not null,
  prices     jsonb not null default '{}'::jsonb, -- {"Cup": 500, "Bag": 75000}, naira for one
  created_at timestamptz not null default now()
);
alter table public.market_items enable row level security;
