-- Lets the owner's own login (used by the Studio app) edit archives, journal entries and their pictures.
-- Everyone else can still only read what is published. Safe to run more than once.

create table if not exists public.site_owners (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.site_owners enable row level security;
revoke all on public.site_owners from anon, authenticated;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.site_owners where user_id = (select auth.uid()));
$$;
revoke execute on function public.is_owner() from public, anon;
grant execute on function public.is_owner() to authenticated;

grant select, insert, update, delete on public.archive_records, public.journal_entries to authenticated;

drop policy if exists "Owner manages archive records" on public.archive_records;
create policy "Owner manages archive records"
on public.archive_records
for all to authenticated
using ((select public.is_owner()))
with check ((select public.is_owner()));

drop policy if exists "Owner manages journal entries" on public.journal_entries;
create policy "Owner manages journal entries"
on public.journal_entries
for all to authenticated
using ((select public.is_owner()))
with check ((select public.is_owner()));

drop policy if exists "Owner manages site pictures" on storage.objects;
create policy "Owner manages site pictures"
on storage.objects
for all to authenticated
using (bucket_id in ('archive-covers', 'journal-photos') and (select public.is_owner()))
with check (bucket_id in ('archive-covers', 'journal-photos') and (select public.is_owner()));

-- Then make your login the owner, once. Put your own email in place of the example:
-- insert into public.site_owners (user_id)
-- select id from auth.users where email = 'you@example.com'
-- on conflict do nothing;
