-- =====================================================================
-- Bubbler Tea: Datenbank, Rollen, Comps-Bildspeicher und Chat
-- Komplett im Supabase SQL Editor ausführen (Run).
-- Kann gefahrlos mehrmals ausgeführt werden und aktualisiert ältere Versionen.
-- =====================================================================

-- ---------- Rollen (Kategorien) mit Rechte-Matrix ----------
-- Die Häkchen lassen sich später auf der Seite "Rechte" ändern.
create table if not exists public.roles (
  id           text primary key,
  sort         int  not null default 0,
  name_de      text not null,
  name_en      text not null,
  comps_view   boolean not null default false,
  comps_upload boolean not null default false,
  chat_gegner  boolean not null default false,
  chat_team    boolean not null default false,
  chat_support boolean not null default true
);

insert into public.roles (id, sort, name_de, name_en, comps_view, comps_upload, chat_gegner, chat_team, chat_support) values
  ('team',      10, 'Team',          'Team',          true,  true,  true,  true,  true),
  ('sub',       20, 'Sub',           'Sub',           true,  true,  true,  true,  true),
  ('coach',     30, 'Coach',         'Coach',         true,  true,  true,  true,  true),
  ('manager',   40, 'Manager',       'Manager',       true,  true,  true,  true,  true),
  ('exmanager', 50, 'Ex-Manager',    'Ex-manager',    true,  false, true,  true,  true),
  ('scrim',     60, 'Scrim-Partner', 'Scrim partner', false, false, true,  false, true),
  ('visitor',   90, 'Besucher',      'Visitor',       false, false, false, false, true)
on conflict (id) do nothing;

-- ---------- Profile ----------
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  email        text,
  display_name text,
  role         text not null default 'visitor',
  created_at   timestamptz not null default now()
);
alter table public.profiles add column if not exists is_admin   boolean not null default false;
alter table public.profiles add column if not exists temp_role  text;
alter table public.profiles add column if not exists temp_until timestamptz;

-- Ältere Rollen-Namen übernehmen
alter table public.profiles drop constraint if exists profiles_role_check;
update public.profiles set is_admin = true where role = 'admin';
update public.profiles set role = case role
  when 'none' then 'visitor' when 'guest' then 'scrim'
  when 'view' then 'team' when 'upload' then 'team' when 'admin' then 'team'
  else role end
where role in ('none','guest','view','upload','admin');
alter table public.profiles alter column role set default 'visitor';

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_role_fkey') then
    alter table public.profiles add constraint profiles_role_fkey foreign key (role) references public.roles(id);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'profiles_temp_role_fkey') then
    alter table public.profiles add constraint profiles_temp_role_fkey foreign key (temp_role) references public.roles(id);
  end if;
end $$;

-- ---------- Hilfsfunktionen ----------
-- Aktuelle Rolle: die temporäre Rolle, solange sie gilt, sonst die normale
create or replace function public.eff_role(uid uuid default auth.uid())
returns text language sql stable security definer set search_path = public as $$
  select case when p.temp_role is not null and p.temp_until > now() then p.temp_role else p.role end
  from public.profiles p where p.id = uid
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.has_perm(perm text)
returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and (
    public.is_admin() or coalesce((
      select case perm
        when 'comps_view'   then r.comps_view or r.comps_upload
        when 'comps_upload' then r.comps_upload
        when 'chat_gegner'  then r.chat_gegner
        when 'chat_team'    then r.chat_team
        when 'chat_support' then r.chat_support
        else false end
      from public.roles r where r.id = public.eff_role()), false))
$$;

create or replace function public.can_chat(ch text)
returns boolean language sql stable security definer set search_path = public as $$
  select ch in ('gegner','team','support') and public.has_perm('chat_' || ch)
$$;

-- Profil automatisch bei Registrierung anlegen (Name = IGN)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email, left(coalesce(nullif(trim(new.raw_user_meta_data->>'name'), ''), split_part(new.email, '@', 1)), 30))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Regeln beim Ändern von Profilen: max. 24 h temporär, eigenen Admin nicht entfernen
create or replace function public.check_profile_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.temp_role is null then
    new.temp_until := null;
  elsif new.temp_until is null or new.temp_until > now() + interval '24 hours 1 minute' then
    raise exception 'Temporäre Rollen gelten höchstens 24 Stunden';
  end if;
  if new.id = auth.uid() and old.is_admin and not new.is_admin then
    raise exception 'Du kannst dir selbst die Admin-Rechte nicht nehmen';
  end if;
  return new;
end $$;

drop trigger if exists profiles_check_update on public.profiles;
create trigger profiles_check_update
  before update on public.profiles
  for each row execute function public.check_profile_update();

-- ---------- Comps ----------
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

-- ---------- Chat ----------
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

create or replace function public.set_message_author()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid();
  new.created_at := now();
  select display_name, public.eff_role(auth.uid()) into new.author_name, new.author_role
    from public.profiles where id = auth.uid();
  return new;
end $$;

drop trigger if exists messages_set_author on public.messages;
create trigger messages_set_author
  before insert on public.messages
  for each row execute function public.set_message_author();

-- ---------- Zugriffsrechte (Row Level Security) ----------
alter table public.roles    enable row level security;
alter table public.profiles enable row level security;
alter table public.comps    enable row level security;
alter table public.messages enable row level security;

revoke all on public.roles, public.profiles, public.comps, public.messages from anon;
revoke insert, update, delete on public.roles, public.profiles from authenticated;
grant usage on schema public to authenticated;
grant select on public.roles, public.profiles to authenticated;
grant update (comps_view, comps_upload, chat_gegner, chat_team, chat_support) on public.roles to authenticated;
grant update (role, is_admin, temp_role, temp_until) on public.profiles to authenticated;
grant select, insert, delete on public.comps, public.messages to authenticated;
grant usage, select on all sequences in schema public to authenticated;

drop policy if exists "rollen lesen" on public.roles;
create policy "rollen lesen" on public.roles for select to authenticated using (true);
drop policy if exists "rechte aendern" on public.roles;
create policy "rechte aendern" on public.roles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "profiles lesen" on public.profiles;
create policy "profiles lesen" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
drop policy if exists "rollen aendern" on public.profiles;
create policy "rollen aendern" on public.profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "comps ansehen" on public.comps;
create policy "comps ansehen" on public.comps for select to authenticated
  using (public.has_perm('comps_view'));
drop policy if exists "comps hochladen" on public.comps;
create policy "comps hochladen" on public.comps for insert to authenticated
  with check (public.has_perm('comps_upload'));
drop policy if exists "comps loeschen" on public.comps;
create policy "comps loeschen" on public.comps for delete to authenticated
  using (public.is_admin() or (uploaded_by = auth.uid() and public.has_perm('comps_upload')));

drop policy if exists "chat lesen" on public.messages;
create policy "chat lesen" on public.messages for select to authenticated
  using (public.can_chat(channel));
drop policy if exists "chat schreiben" on public.messages;
create policy "chat schreiben" on public.messages for insert to authenticated
  with check (public.can_chat(channel));
drop policy if exists "chat loeschen" on public.messages;
create policy "chat loeschen" on public.messages for delete to authenticated
  using (public.is_admin() or (user_id = auth.uid() and public.can_chat(channel)));

-- ---------- Bildspeicher (privat, max. 10 MB pro Bild) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('comps', 'comps', false, 10485760, array['image/png','image/jpeg','image/webp','image/gif'])
on conflict (id) do update set public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "comps bilder ansehen" on storage.objects;
create policy "comps bilder ansehen" on storage.objects for select to authenticated
  using (bucket_id = 'comps' and public.has_perm('comps_view'));
drop policy if exists "comps bilder hochladen" on storage.objects;
create policy "comps bilder hochladen" on storage.objects for insert to authenticated
  with check (bucket_id = 'comps' and public.has_perm('comps_upload')
    and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "comps bilder loeschen" on storage.objects;
create policy "comps bilder loeschen" on storage.objects for delete to authenticated
  using (bucket_id = 'comps' and (public.is_admin()
    or (public.has_perm('comps_upload') and (storage.foldername(name))[1] = auth.uid()::text)));

-- Live-Updates für den Chat
do $$ begin
  if not exists (select 1 from pg_publication_tables
                 where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages') then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;

-- ---------- Stufe "Rechte vergeben" ----------
-- Wer can_assign hat, darf Rollen und 24-h-Rollen verteilen, aber keine Admins
-- ändern, niemanden zum Admin machen, sich selbst nichts geben und keine E-Mails sehen.
alter table public.profiles add column if not exists can_assign boolean not null default false;
grant update (can_assign) on public.profiles to authenticated;

create or replace function public.can_assign()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin or can_assign from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.list_members()
returns table (id uuid, display_name text, email text, role text, is_admin boolean,
               can_assign boolean, temp_role text, temp_until timestamptz, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.can_assign() then raise exception 'Keine Berechtigung'; end if;
  return query
    select p.id, p.display_name,
           case when public.is_admin() then p.email else null end,
           p.role, p.is_admin, p.can_assign, p.temp_role, p.temp_until, p.created_at
    from public.profiles p order by p.created_at desc;
end $$;

create or replace function public.assign_check(target uuid)
returns void language plpgsql stable security definer set search_path = public as $$
begin
  if not public.can_assign() then raise exception 'Keine Berechtigung'; end if;
  if not public.is_admin() then
    if target = auth.uid() then raise exception 'Du kannst dir selbst keine Rolle geben'; end if;
    if (select is_admin from public.profiles where id = target) then
      raise exception 'Admins kann nur ein Admin ändern';
    end if;
  end if;
end $$;

create or replace function public.set_member_role(target uuid, new_role text)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform public.assign_check(target);
  update public.profiles set role = new_role where id = target;
end $$;

create or replace function public.set_member_temp(target uuid, new_role text, hours int)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform public.assign_check(target);
  if new_role is null then
    update public.profiles set temp_role = null, temp_until = null where id = target;
  else
    if hours is null or hours < 1 or hours > 24 then raise exception 'Höchstens 24 Stunden'; end if;
    update public.profiles set temp_role = new_role, temp_until = now() + make_interval(hours => hours) where id = target;
  end if;
end $$;

revoke execute on function public.list_members(), public.assign_check(uuid),
  public.set_member_role(uuid, text), public.set_member_temp(uuid, text, int) from public, anon;
grant execute on function public.list_members(), public.set_member_role(uuid, text),
  public.set_member_temp(uuid, text, int) to authenticated;

-- Alte Funktion aus der ersten Version entfernen
drop function if exists public.my_role();

-- =====================================================================
-- Ersten Admin festlegen (nach deiner Registrierung). E-Mail eintragen,
-- nur diese Zeile markieren und ausführen:
--
-- update public.profiles set is_admin = true, role = 'manager' where email = 'DEINE@EMAIL.de';
-- =====================================================================
