-- =====================================================================
-- Bubbler Tea: Datenbank, Rechte und Bildspeicher für die Comps-Seite
-- Einmal komplett im Supabase SQL Editor ausführen (Run).
-- Man kann es gefahrlos mehrmals ausführen.
-- =====================================================================

-- Rechte-Stufen:
--   none   = angemeldet, aber noch keine Rechte (Standard nach Registrierung)
--   view   = darf Comps ansehen
--   upload = darf Comps ansehen, hochladen und eigene löschen
--   admin  = darf alles und Rechte vergeben

create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  email        text,
  display_name text,
  role         text not null default 'none' check (role in ('none','view','upload','admin')),
  created_at   timestamptz not null default now()
);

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

-- =====================================================================
-- NACHDEM du dich auf der Webseite registriert hast: dich selbst zum Admin
-- machen. E-Mail eintragen, nur diese Zeile markieren und ausführen:
--
-- update public.profiles set role = 'admin' where email = 'DEINE@EMAIL.de';
-- =====================================================================
