-- View counter for the live room (/live).
-- Only the server (service_role key) can read or change it.

create table if not exists public.site_counters (
  name text primary key,
  total bigint not null default 0
);

alter table public.site_counters enable row level security;

create or replace function public.bump_counter(counter_name text)
returns bigint
language sql
set search_path = ''
as $$
  insert into public.site_counters (name, total)
  values (counter_name, 1)
  on conflict (name) do update set total = public.site_counters.total + 1
  returning total;
$$;

revoke execute on function public.bump_counter(text) from public, anon, authenticated;
grant execute on function public.bump_counter(text) to service_role;
