-- An optional button on an archive entry. No link means no button.
-- Safe to run more than once, and it changes nothing that is already there.

alter table public.archive_records add column if not exists link_url text;
alter table public.archive_records add column if not exists link_label text;

-- The first one: the Discord bot's invite.
update public.archive_records
set link_url = 'https://discord.com/oauth2/authorize?client_id=1494645067552526408&scope=bot+applications.commands&permissions=1100337244374',
    link_label = 'Add to Discord'
where slug = 'discord-automation' and link_url is null;
