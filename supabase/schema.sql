-- Nurul Iman backoffice. Run once in the Supabase SQL Editor.
-- Apply backoffice-v2.sql afterwards for inventory and admin-account management.
begin;

create table if not exists public.cms_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('super_admin','admin')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.cms_admins add column if not exists role text not null default 'admin' check (role in ('super_admin','admin'));
alter table public.cms_admins add column if not exists active boolean not null default true;
alter table public.cms_admins enable row level security;
revoke all on public.cms_admins from anon, authenticated;
grant select on public.cms_admins to authenticated;
-- Server account management needs explicit privileges on newer Supabase projects.
grant select, insert, update on public.cms_admins to service_role;
drop policy if exists "cms_admin_reads_own_membership" on public.cms_admins;
create policy "cms_admin_reads_own_membership" on public.cms_admins for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.cms_is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.cms_admins where user_id = (select auth.uid()) and active and role = 'super_admin'); $$;
revoke all on function public.cms_is_admin() from public, anon;
grant execute on function public.cms_is_admin() to authenticated;

create table if not exists public.cms_sites (
  id text primary key check (id = 'main'),
  document jsonb not null default '{}'::jsonb check (jsonb_typeof(document) = 'object' and octet_length(document::text) <= 2000000),
  revision integer not null default 0 check (revision >= 0),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
create table if not exists public.cms_drafts (
  id text primary key check (id = 'main'),
  document jsonb not null default '{}'::jsonb check (jsonb_typeof(document) = 'object' and octet_length(document::text) <= 2000000),
  revision integer not null default 0 check (revision >= 0),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
create table if not exists public.cms_versions (
  id uuid primary key default gen_random_uuid(),
  revision integer not null unique,
  document jsonb not null check (jsonb_typeof(document) = 'object' and octet_length(document::text) <= 2000000),
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);
alter table public.cms_sites enable row level security;
alter table public.cms_drafts enable row level security;
alter table public.cms_versions enable row level security;
revoke all on public.cms_sites, public.cms_drafts, public.cms_versions from anon, authenticated;
grant select on public.cms_sites to anon, authenticated;
grant select on public.cms_drafts, public.cms_versions to authenticated;
drop policy if exists "cms_public_published_read" on public.cms_sites;
create policy "cms_public_published_read" on public.cms_sites for select to anon, authenticated using (true);
drop policy if exists "cms_admin_draft_read" on public.cms_drafts;
create policy "cms_admin_draft_read" on public.cms_drafts for select to authenticated using ((select public.cms_is_admin()));
drop policy if exists "cms_admin_version_read" on public.cms_versions;
create policy "cms_admin_version_read" on public.cms_versions for select to authenticated using ((select public.cms_is_admin()));
insert into public.cms_sites (id) values ('main') on conflict do nothing;

create or replace function public.cms_save_draft(p_document jsonb, p_expected_revision integer)
returns integer language plpgsql security definer set search_path = '' as $$
declare next_revision integer;
begin
  if not public.cms_is_admin() then raise exception 'CMS_FORBIDDEN' using errcode = '42501'; end if;
  if p_document is null or jsonb_typeof(p_document) <> 'object' or p_document->>'schemaVersion' is distinct from '1' then raise exception 'CMS_INVALID_DOCUMENT'; end if;
  insert into public.cms_drafts (id) values ('main') on conflict do nothing;
  update public.cms_drafts set document = p_document, revision = revision + 1, updated_at = now(), updated_by = auth.uid()
    where id = 'main' and revision = p_expected_revision returning revision into next_revision;
  if not found then raise exception 'CMS_CONFLICT' using errcode = '40001'; end if;
  return next_revision;
end;
$$;

create or replace function public.cms_publish(p_document jsonb, p_expected_revision integer)
returns integer language plpgsql security definer set search_path = '' as $$
declare next_revision integer;
begin
  if not public.cms_is_admin() then raise exception 'CMS_FORBIDDEN' using errcode = '42501'; end if;
  if p_document is null or p_document->>'schemaVersion' is distinct from '1'
    or jsonb_typeof(p_document->'identity') is distinct from 'object'
    or jsonb_typeof(p_document->'theme') is distinct from 'object'
    or jsonb_typeof(p_document->'home') is distinct from 'object'
    or jsonb_typeof(p_document->'pages') is distinct from 'array' then raise exception 'CMS_INVALID_DOCUMENT'; end if;
  update public.cms_sites set document = p_document, revision = revision + 1, updated_at = now(), updated_by = auth.uid()
    where id = 'main' and revision = p_expected_revision returning revision into next_revision;
  if not found then raise exception 'CMS_CONFLICT' using errcode = '40001'; end if;
  insert into public.cms_versions (revision, document, created_by) values (next_revision, p_document, auth.uid());
  return next_revision;
end;
$$;
revoke all on function public.cms_save_draft(jsonb,integer), public.cms_publish(jsonb,integer) from public, anon;
grant execute on function public.cms_save_draft(jsonb,integer), public.cms_publish(jsonb,integer) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cms-media','cms-media',true,5242880,array['image/png','image/jpeg','image/webp','image/gif'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "cms_media_admin_list" on storage.objects;
create policy "cms_media_admin_list" on storage.objects for select to authenticated
  using (bucket_id = 'cms-media' and (select public.cms_is_admin()));
drop policy if exists "cms_media_admin_upload" on storage.objects;
create policy "cms_media_admin_upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'cms-media' and (storage.foldername(name))[1] = 'public' and (select public.cms_is_admin()));

commit;

-- Setelah migrasi lengkap, buat akun pemilik di Authentication > Users.
-- Jalankan bootstrap-owner.sql secara terpisah untuk memberikan peran pemilik.
