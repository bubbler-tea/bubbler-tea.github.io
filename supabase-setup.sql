-- =====================================================================
-- Bubbler Tea: Datenbank, Rechte und Bildspeicher für die Comps-Seite
-- Einmal komplett im Supabase SQL Editor ausführen (Run).
-- Man kann es gefahrlos mehrmals ausführen.
-- =====================================================================

-- Rechte-Stufen:
--   none   = angemeldet, aber noch keine Rechte (Standard nach Registrierung).
--            Darf nur im Chat-Kanal "Support" schreiben.
--   guest  = Gegner/Gast: Chat-Kanäle "Gegner" und "Support", keine Comps
--   view   = darf Comps ansehen und im Team-Chat schreiben
--   upload = darf Comps ansehen, hochladen und eigene löschen
--   admin  = darf alles und Rechte vergeben

create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  email        text,
  display_name text,
  role         text not null default 'none',
  created_at   timestamptz not null default now()
);
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('none','guest','view','upload','admin'));

create table if not exists public.comps (
  id            uuid primary key default gen_random_uuid(),
  title         text not null check (char_length(title) between 1 and 80),
  mode          text,
  notes         text check (char_length(notes) <= 500),
  path          text not null,
  uploaded_by   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  uploader_name text,
  created_at    timestamptz not null default now()
);

-- Rolle des angemeldeten Nutzers (security definer, damit die Policies sie lesen können)
create or replace function public.my_role()
returns text language sql stable security definer set search_path = public as $$
  select coalesce((select role from public.profiles where id = auth.uid()), 'none')
$$;

-- Profil automatisch bei Registrierung anlegen
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email, left(coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)), 30))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Uploader-Name und -ID beim Hochladen vom Server setzen (nicht fälschbar)
create or replace function public.set_comp_uploader()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.uploaded_by := auth.uid();
  new.uploader_name := (select display_name from public.profiles where id = auth.uid());
  return new;
end $$;

drop trigger if exists comps_set_uploader on public.comps;
create trigger comps_set_uploader
  before insert on public.comps
  for each row execute function public.set_comp_uploader();

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.comps    enable row level security;

-- Nur die Spalte "role" darf geändert werden, und nur von Admins (siehe Policy)
revoke insert, update, delete on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (role) on public.profiles to authenticated;

drop policy if exists "profiles lesen" on public.profiles;
create policy "profiles lesen" on public.profiles for select to authenticated
  using (id = auth.uid() or public.my_role() = 'admin');

drop policy if exists "rollen aendern" on public.profiles;
create policy "rollen aendern" on public.profiles for update to authenticated
  using (public.my_role() = 'admin' and id <> auth.uid())
  with check (public.my_role() = 'admin');

revoke all on public.comps from anon;
grant select, insert, delete on public.comps to authenticated;

drop policy if exists "comps ansehen" on public.comps;
create policy "comps ansehen" on public.comps for select to authenticated
  using (public.my_role() in ('view','upload','admin'));

drop policy if exists "comps hochladen" on public.comps;
create policy "comps hochladen" on public.comps for insert to authenticated
  with check (public.my_role() in ('upload','admin'));

drop policy if exists "comps loeschen" on public.comps;
create policy "comps loeschen" on public.comps for delete to authenticated
  using (public.my_role() = 'admin' or (public.my_role() = 'upload' and uploaded_by = auth.uid()));

-- ---------- Bildspeicher (privat, max. 10 MB pro Bild) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('comps', 'comps', false, 10485760, array['image/png','image/jpeg','image/webp','image/gif'])
on conflict (id) do update set public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "comps bilder ansehen" on storage.objects;
create policy "comps bilder ansehen" on storage.objects for select to authenticated
  using (bucket_id = 'comps' and public.my_role() in ('view','upload','admin'));

drop policy if exists "comps bilder hochladen" on storage.objects;
create policy "comps bilder hochladen" on storage.objects for insert to authenticated
  with check (bucket_id = 'comps'
    and public.my_role() in ('upload','admin')
    and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "comps bilder loeschen" on storage.objects;
create policy "comps bilder loeschen" on storage.objects for delete to authenticated
  using (bucket_id = 'comps' and (
    public.my_role() = 'admin'
    or (public.my_role() = 'upload' and (storage.foldername(name))[1] = auth.uid()::text)));

-- ---------- Chat ----------
-- Kanäle: support = alle Angemeldeten, gegner = Gäste + Team, team = nur Team
create table if not exists public.messages (
  id          bigint generated always as identity primary key,
  channel     text not null check (channel in ('gegner','team','support')),
  body        text not null check (char_length(trim(body)) between 1 and 1000),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author_name text,
  author_role text,
  created_at  timestamptz not null default now()
);
create index if not exists messages_channel_time on public.messages (channel, created_at desc);

create or replace function public.can_chat(ch text)
returns boolean language sql stable security definer set search_path = public as $$
  select case ch
    when 'support' then auth.uid() is not null
    when 'gegner'  then public.my_role() in ('guest','view','upload','admin')
    when 'team'    then public.my_role() in ('view','upload','admin')
    else false end
$$;

create or replace function public.set_message_author()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid();
  new.created_at := now();
  select display_name, role into new.author_name, new.author_role
    from public.profiles where id = auth.uid();
  return new;
end $$;

drop trigger if exists messages_set_author on public.messages;
create trigger messages_set_author
  before insert on public.messages
  for each row execute function public.set_message_author();

alter table public.messages enable row level security;
revoke all on public.messages from anon;
grant select, insert, delete on public.messages to authenticated;
grant usage on schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

drop policy if exists "chat lesen" on public.messages;
create policy "chat lesen" on public.messages for select to authenticated
  using (public.can_chat(channel));

drop policy if exists "chat schreiben" on public.messages;
create policy "chat schreiben" on public.messages for insert to authenticated
  with check (public.can_chat(channel));

drop policy if exists "chat loeschen" on public.messages;
create policy "chat loeschen" on public.messages for delete to authenticated
  using (public.my_role() = 'admin' or (user_id = auth.uid() and public.can_chat(channel)));

-- Live-Updates für den Chat einschalten
do $$ begin
  if not exists (select 1 from pg_publication_tables
                 where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages') then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;

-- =====================================================================
-- NACHDEM du dich auf der Webseite registriert hast: dich selbst zum Admin
-- machen. E-Mail eintragen, nur diese Zeile markieren und ausführen:
--
-- update public.profiles set role = 'admin' where email = 'DEINE@EMAIL.de';
-- =====================================================================
