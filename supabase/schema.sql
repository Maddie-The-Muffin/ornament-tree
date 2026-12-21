-- Run this once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.

create table public.ornaments (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  -- Base color of the ornament ball, e.g. '#c0392b'
  color      text not null check (color ~ '^#[0-9a-fA-F]{6}$'),
  -- The drawing as a PNG data URL ('data:image/png;base64,...'), transparent where undrawn
  image      text not null check (image like 'data:image/png;base64,%' and length(image) < 100000),
  -- Moderation: new ornaments are hidden until you tick this in the Table Editor
  approved   boolean not null default false,
  -- Salted hash of the submitter's IP, used only for rate limiting (never the raw IP)
  ip_hash    text
);

create index ornaments_rate_limit_idx on public.ornaments (ip_hash, created_at);
create index ornaments_approved_idx on public.ornaments (approved);

-- Row Level Security ON with no policies = the public (anon) key cannot read or write
-- the table directly at all. That keeps ip_hash and unapproved drawings private.
alter table public.ornaments enable row level security;

-- The only public way in: a function that returns N random *approved* ornaments,
-- and only the columns the page needs.
-- "security definer" means it runs with the function owner's rights, so it can
-- read the table even though anon can't.
create or replace function public.random_ornaments(n int default 10)
returns table (id uuid, color text, image text)
language sql
stable
security definer
set search_path = public
as $$
  select o.id, o.color, o.image
  from public.ornaments o
  where o.approved
  order by random()
  limit least(n, 10);
$$;

revoke all on function public.random_ornaments(int) from public;
grant execute on function public.random_ornaments(int) to anon, authenticated;

-- Inserts happen only from /api/submit (a Vercel serverless function) using the
-- service_role key, which bypasses RLS. That key must never reach the browser.
-- Newer Supabase projects don't grant table access to roles automatically,
-- so give service_role (and only service_role) access explicitly.
grant all on public.ornaments to service_role;
