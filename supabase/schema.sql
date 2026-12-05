-- Reforma del chalet (chaletreforma) · esquema en el proyecto Supabase tablero-equipo.
-- Proyecto personal, ajeno al tablero. Solo crea objetos con prefijo rf_ y el bucket rf-media.
-- Acceso: solo usuarios autenticados cuyo email esté en rf_miembros.

create table if not exists public.rf_miembros (
  email text primary key,
  nombre text,
  creado timestamptz not null default now()
);
comment on table public.rf_miembros is 'Reforma chalet: emails con acceso a la app. Proyecto personal, ajeno al tablero.';
alter table public.rf_miembros enable row level security;

create or replace function public.rf_es_miembro()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.rf_miembros m
    where lower(m.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.rf_es_miembro() from public, anon;
grant execute on function public.rf_es_miembro() to authenticated;

create policy rf_miembros_propio on public.rf_miembros
  for select to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

create or replace function public.rf_touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end;
$$;

-- Una tabla por colección de la app; cada documento es un jsonb
do $$
declare t text;
begin
  foreach t in array array['rf_cfg', 'rf_plantas', 'rf_estancias', 'rf_selecciones', 'rf_partidas', 'rf_ayudas', 'rf_novedades'] loop
    execute format('create table if not exists public.%I (
      id text primary key,
      data jsonb not null default ''{}''::jsonb,
      updated_at timestamptz not null default now(),
      updated_by uuid default auth.uid()
    )', t);
    execute format('comment on table public.%I is %L', t, 'Reforma chalet: documentos de la app (' || t || '). Proyecto personal, ajeno al tablero.');
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.rf_es_miembro()) with check (public.rf_es_miembro())', t || '_miembros', t);
    execute format('create trigger %I before insert or update on public.%I for each row execute function public.rf_touch()', t || '_touch', t);
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- Fotos, planos de fondo, fotos 360 y modelos 3D: bucket privado (URLs firmadas de 6 h)
insert into storage.buckets (id, name, public, file_size_limit)
values ('rf-media', 'rf-media', false, 52428800)
on conflict (id) do nothing;

create policy rf_media_leer on storage.objects for select to authenticated
  using (bucket_id = 'rf-media' and public.rf_es_miembro());
create policy rf_media_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'rf-media' and public.rf_es_miembro());
create policy rf_media_cambiar on storage.objects for update to authenticated
  using (bucket_id = 'rf-media' and public.rf_es_miembro())
  with check (bucket_id = 'rf-media' and public.rf_es_miembro());
create policy rf_media_borrar on storage.objects for delete to authenticated
  using (bucket_id = 'rf-media' and public.rf_es_miembro());

-- Dar acceso a alguien:
-- insert into public.rf_miembros (email, nombre) values ('correo@ejemplo.com', 'Nombre');
