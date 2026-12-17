-- =====================================================================
-- Something Blue Before I Do — base de datos del RSVP
-- Pega todo esto en Supabase → SQL Editor → New query → Run
-- =====================================================================

-- 1) Tabla de confirmaciones
create table if not exists public.rsvps (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  full_name     text not null check (char_length(full_name) between 3 and 120),
  attending     boolean not null,
  receipt_path  text check (receipt_path is null or receipt_path ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}/[0-9a-f-]{36}\.(jpg|jpeg|png|webp|heic|heif|pdf)$'),
  status        text not null default 'pendiente' check (status in ('pendiente','validado','rechazado')),
  notes         text,
  reviewed_at   timestamptz
);

alter table public.rsvps enable row level security;

-- Lista de organizadoras con acceso al panel (cambia los correos)
create table if not exists public.organizers (email text primary key);
alter table public.organizers enable row level security;
insert into public.organizers (email) values
  ('claudia@ejemplo.com'),
  ('paula@ejemplo.com')
on conflict do nothing;

create or replace function public.is_organizer() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.organizers o where lower(o.email) = lower(auth.jwt() ->> 'email'));
$$;
grant execute on function public.is_organizer() to authenticated;

-- Invitados (sin cuenta): solo pueden INSERTAR, nunca leer ni modificar.
drop policy if exists "guests insert" on public.rsvps;
create policy "guests insert" on public.rsvps
  for insert to anon
  with check (status = 'pendiente' and notes is null and reviewed_at is null);

-- Organizadoras (correo en public.organizers): leen y actualizan todo.
drop policy if exists "organizers read" on public.rsvps;
create policy "organizers read" on public.rsvps
  for select to authenticated using (public.is_organizer());

drop policy if exists "organizers update" on public.rsvps;
create policy "organizers update" on public.rsvps
  for update to authenticated using (public.is_organizer()) with check (public.is_organizer());

drop policy if exists "organizers delete" on public.rsvps;
create policy "organizers delete" on public.rsvps
  for delete to authenticated using (public.is_organizer());

-- Tiempo real para el panel
do $$ begin
  alter publication supabase_realtime add table public.rsvps;
exception when duplicate_object then null; end $$;

-- 2) Bucket privado para los comprobantes (máx. 15 MB, solo imágenes y PDF)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('comprobantes', 'comprobantes', false, 15728640,
        array['image/jpeg','image/png','image/webp','image/heic','image/heif','application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Invitados: solo pueden SUBIR archivos nuevos (no listar, ver, reemplazar ni borrar).
drop policy if exists "guests upload receipts" on storage.objects;
create policy "guests upload receipts" on storage.objects
  for insert to anon
  with check (bucket_id = 'comprobantes');

-- Organizadoras: pueden ver los comprobantes.
drop policy if exists "organizers read receipts" on storage.objects;
create policy "organizers read receipts" on storage.objects
  for select to authenticated
  using (bucket_id = 'comprobantes' and public.is_organizer());

drop policy if exists "organizers delete receipts" on storage.objects;
create policy "organizers delete receipts" on storage.objects
  for delete to authenticated
  using (bucket_id = 'comprobantes' and public.is_organizer());
