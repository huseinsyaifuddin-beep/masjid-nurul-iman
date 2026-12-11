-- Generated from source migrations in dependency order. Safe to rerun.

-- SOURCE: schema.sql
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


-- SOURCE: backoffice-v2.sql
-- Run AFTER schema.sql. Safe to rerun; existing accounts become ordinary admins.
begin;
alter table public.cms_admins add column if not exists role text not null default 'admin' check (role in ('super_admin','admin'));
alter table public.cms_admins add column if not exists active boolean not null default true;
alter table public.cms_admins add column if not exists display_name text not null default '';
alter table public.cms_admins add column if not exists email text not null default '';
grant select, insert, update on public.cms_admins to service_role;
create or replace function public.cms_is_admin() returns boolean language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.cms_admins where user_id=auth.uid() and active and role='super_admin'); $$;
create or replace function public.aid_is_member() returns boolean language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.cms_admins where user_id=auth.uid() and active and role in ('admin','super_admin')); $$;
revoke all on function public.aid_is_member() from public, anon;
grant execute on function public.aid_is_member() to authenticated;
drop policy if exists cms_super_reads_members on public.cms_admins;
create policy cms_super_reads_members on public.cms_admins for select to authenticated using ((select public.cms_is_admin()));

create table if not exists public.aid_teams (
 id uuid primary key default gen_random_uuid(), name text not null check(length(trim(name)) between 1 and 150),
 area text not null default '' check(length(area)<=500), active boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists public.aid_couriers (
 id uuid primary key default gen_random_uuid(), name text not null check(length(trim(name)) between 1 and 150),
 phone text not null default '' check(length(phone)<=80), team_id uuid not null references public.aid_teams(id),
 active boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists public.aid_recipients (
 id uuid primary key default gen_random_uuid(), program text not null check(program in ('zakat','qurban')),
 name text not null check(length(trim(name)) between 1 and 150), address text not null check(length(trim(address)) between 1 and 1000),
 household_size integer not null default 1 check(household_size between 1 and 100), notes text not null default '' check(length(notes)<=2000),
 house_photo_path text not null default '' check(house_photo_path='' or house_photo_path like 'recipients/%'),
 active boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists public.aid_receipts (
 id uuid primary key default gen_random_uuid(), program text not null check(program in ('zakat','qurban')),
 kind text not null, label text not null check(length(trim(label)) between 1 and 150), donor text not null default '' check(length(donor)<=150),
 animal_count integer not null default 0 check(animal_count between 0 and 100000),
 prepared_bags integer not null check(prepared_bags between 0 and 1000000),
 created_at timestamptz not null default now(), created_by uuid references auth.users(id),
 check((program='zakat' and kind in ('fitrah','mal') and animal_count=0) or (program='qurban' and kind in ('sapi','kambing') and animal_count>0))
);
create table if not exists public.aid_allocations (
 id uuid primary key default gen_random_uuid(), receipt_id uuid not null references public.aid_receipts(id),
 team_id uuid not null references public.aid_teams(id), courier_id uuid not null references public.aid_couriers(id),
 quantity integer not null check(quantity between 1 and 1000000), returned_quantity integer not null default 0 check(returned_quantity>=0 and returned_quantity<=quantity),
 closed boolean not null default false, created_at timestamptz not null default now(), created_by uuid references auth.users(id)
);
create table if not exists public.aid_deliveries (
 id uuid primary key default gen_random_uuid(), allocation_id uuid not null references public.aid_allocations(id),
 recipient_id uuid not null references public.aid_recipients(id), quantity integer not null check(quantity between 1 and 1000000),
 notes text not null default '' check(length(notes)<=2000), created_at timestamptz not null default now(), created_by uuid references auth.users(id)
);
create index if not exists aid_receipt_program on public.aid_receipts(program);
create index if not exists aid_allocation_receipt on public.aid_allocations(receipt_id);
create index if not exists aid_delivery_allocation on public.aid_deliveries(allocation_id);
create index if not exists aid_delivery_recipient on public.aid_deliveries(recipient_id);
create or replace function public.aid_recipient_program_immutable() returns trigger language plpgsql set search_path='' as $$ begin
 if new.program is distinct from old.program then raise exception 'Program penerima tidak dapat dipindahkan; buat profil terpisah untuk program lain'; end if;
 return new;
end $$;
drop trigger if exists aid_recipient_program_fixed on public.aid_recipients;
create trigger aid_recipient_program_fixed before update on public.aid_recipients for each row execute function public.aid_recipient_program_immutable();
do $$ declare t text; begin
 foreach t in array array['aid_teams','aid_couriers','aid_recipients','aid_receipts','aid_allocations','aid_deliveries'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from anon, authenticated',t);
 execute format('grant select on public.%I to authenticated',t);
 execute format('drop policy if exists member_read on public.%I',t);
 execute format('create policy member_read on public.%I for select to authenticated using ((select public.cms_is_admin()))',t);
 end loop;
 foreach t in array array['aid_teams','aid_couriers','aid_recipients'] loop
 execute format('grant insert, update on public.%I to authenticated',t);
 execute format('drop policy if exists member_insert on public.%I',t);
 execute format('drop policy if exists member_update on public.%I',t);
 execute format('create policy member_insert on public.%I for insert to authenticated with check ((select public.cms_is_admin()))',t);
 execute format('create policy member_update on public.%I for update to authenticated using ((select public.cms_is_admin())) with check ((select public.cms_is_admin()))',t);
 end loop;
end $$;

create or replace function public.aid_receive(p_program text,p_kind text,p_label text,p_donor text,p_animals integer,p_bags integer)
returns uuid language plpgsql security definer set search_path='' as $$ declare result uuid; begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 insert into public.aid_receipts(program,kind,label,donor,animal_count,prepared_bags,created_by)
 values(p_program,p_kind,trim(p_label),trim(p_donor),p_animals,p_bags,auth.uid()) returning id into result; return result;
end $$;
create or replace function public.aid_prepare(p_receipt uuid,p_bags integer)
returns void language plpgsql security definer set search_path='' as $$ begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 if p_bags is null or p_bags<1 then raise exception 'Jumlah kantong harus positif'; end if;
 update public.aid_receipts set prepared_bags=prepared_bags+p_bags where id=p_receipt;
 if not found then raise exception 'Penerimaan tidak ditemukan'; end if;
end $$;
create or replace function public.aid_allocate(p_receipt uuid,p_team uuid,p_courier uuid,p_quantity integer)
returns uuid language plpgsql security definer set search_path='' as $$ declare r public.aid_receipts; used bigint; result uuid; begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 if p_quantity is null or p_quantity<1 then raise exception 'Jumlah kantong harus positif'; end if;
 select * into r from public.aid_receipts where id=p_receipt for update;
 if not found then raise exception 'Penerimaan tidak ditemukan'; end if;
 if not exists(select 1 from public.aid_couriers c join public.aid_teams t on c.team_id=t.id where c.id=p_courier and t.id=p_team and c.active and t.active) then raise exception 'Petugas dan tim tidak cocok atau tidak aktif'; end if;
 select coalesce(sum(quantity-returned_quantity),0) into used from public.aid_allocations where receipt_id=p_receipt;
 if p_quantity>r.prepared_bags-used then raise exception 'Stok kantong tidak mencukupi'; end if;
 insert into public.aid_allocations(receipt_id,team_id,courier_id,quantity,created_by) values(p_receipt,p_team,p_courier,p_quantity,auth.uid()) returning id into result; return result;
end $$;
create or replace function public.aid_deliver(p_allocation uuid,p_recipient uuid,p_quantity integer,p_notes text)
returns uuid language plpgsql security definer set search_path='' as $$ declare a public.aid_allocations; used bigint; program_name text; result uuid; begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 if p_quantity is null or p_quantity<1 then raise exception 'Jumlah kantong harus positif'; end if;
 select * into a from public.aid_allocations where id=p_allocation for update;
 if not found or a.closed then raise exception 'Alokasi tidak ditemukan atau sudah ditutup'; end if;
 select program into program_name from public.aid_receipts where id=a.receipt_id;
 if not exists(select 1 from public.aid_recipients where id=p_recipient and program=program_name and active) then raise exception 'Penerima tidak aktif atau berbeda program'; end if;
 select coalesce(sum(quantity),0) into used from public.aid_deliveries where allocation_id=p_allocation;
 if p_quantity>a.quantity-a.returned_quantity-used then raise exception 'Sisa kantong tim tidak mencukupi'; end if;
 insert into public.aid_deliveries(allocation_id,recipient_id,quantity,notes,created_by) values(p_allocation,p_recipient,p_quantity,p_notes,auth.uid()) returning id into result; return result;
end $$;
create or replace function public.aid_close_allocation(p_allocation uuid)
returns void language plpgsql security definer set search_path='' as $$ declare a public.aid_allocations; used bigint; begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 select * into a from public.aid_allocations where id=p_allocation for update;
 if not found or a.closed then raise exception 'Alokasi tidak ditemukan atau sudah ditutup'; end if;
 perform 1 from public.aid_receipts where id=a.receipt_id for update;
 select coalesce(sum(quantity),0) into used from public.aid_deliveries where allocation_id=p_allocation;
 update public.aid_allocations set closed=true, returned_quantity=a.quantity-used where id=p_allocation;
end $$;
-- Public endpoint exposes totals only, never recipients, addresses, couriers or photos.
create or replace function public.aid_public_summary(p_program text)
returns jsonb language sql stable security definer set search_path='' as $$
 with receipts as (select * from public.aid_receipts where program=p_program),
 allocations as (select a.* from public.aid_allocations a join receipts r on r.id=a.receipt_id),
 deliveries as (select d.* from public.aid_deliveries d join allocations a on a.id=d.allocation_id)
 select jsonb_build_object('prepared',coalesce((select sum(prepared_bags) from receipts),0),
 'available',coalesce((select sum(prepared_bags) from receipts),0)-coalesce((select sum(quantity-returned_quantity) from allocations),0),
 'inTransit',coalesce((select sum(quantity-returned_quantity) from allocations),0)-coalesce((select sum(quantity) from deliveries),0),
 'delivered',coalesce((select sum(quantity) from deliveries),0),'recipients',(select count(distinct recipient_id) from deliveries),
 'cows',coalesce((select sum(animal_count) from receipts where kind='sapi'),0), 'goats',coalesce((select sum(animal_count) from receipts where kind='kambing'),0));
$$;
revoke all on function public.aid_receive(text,text,text,text,integer,integer),public.aid_prepare(uuid,integer),public.aid_allocate(uuid,uuid,uuid,integer),public.aid_deliver(uuid,uuid,integer,text),public.aid_close_allocation(uuid) from public,anon;
grant execute on function public.aid_receive(text,text,text,text,integer,integer),public.aid_prepare(uuid,integer),public.aid_allocate(uuid,uuid,uuid,integer),public.aid_deliver(uuid,uuid,integer,text),public.aid_close_allocation(uuid) to authenticated;
revoke all on function public.aid_public_summary(text) from public;
grant execute on function public.aid_public_summary(text) to anon,authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('aid-private','aid-private',false,5242880,array['image/png','image/jpeg','image/webp'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists aid_photo_read on storage.objects;
drop policy if exists aid_photo_upload on storage.objects;
create policy aid_photo_read on storage.objects for select to authenticated using(bucket_id='aid-private' and (select public.cms_is_admin()));
create policy aid_photo_upload on storage.objects for insert to authenticated with check(bucket_id='aid-private' and (storage.foldername(name))[1]='recipients' and (select public.cms_is_admin()));
commit;
-- Tahap berikutnya dilakukan TERPISAH menggunakan bootstrap-owner.sql.
-- Buat akun pemilik di Authentication > Users terlebih dahulu.

-- Preserve period boundaries when this older setup script is rerun.
do $period_guard$ begin if to_regprocedure('public.aid_secure_period_legacy()') is not null then perform public.aid_secure_period_legacy(); end if; end $period_guard$;


-- SOURCE: zakat-recipient-import.sql
-- Jalankan sekali di SQL Editor untuk menambahkan impor penerima zakat.
-- Aman dijalankan ulang; tidak mengubah penerima, foto, atau penyaluran lama.
begin;

alter table public.aid_recipients add column if not exists recipient_no text not null default '';
alter table public.aid_recipients add column if not exists asnaf text;
alter table public.aid_recipients add column if not exists planned_bags integer;
do $$ begin
  if not exists (select 1 from pg_constraint where conrelid = 'public.aid_recipients'::regclass and conname = 'aid_recipient_asnaf_valid') then
    alter table public.aid_recipients add constraint aid_recipient_asnaf_valid check (
      asnaf is null or (program = 'zakat' and asnaf in ('fakir','miskin','amil','mualaf','riqab','gharimin','fisabilillah','ibnu_sabil'))
    );
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.aid_recipients'::regclass and conname = 'aid_recipient_no_valid') then
    alter table public.aid_recipients add constraint aid_recipient_no_valid check (recipient_no = '' or (recipient_no ~ '^[0-9]{1,40}$' and recipient_no ~ '[1-9]'));
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.aid_recipients'::regclass and conname = 'aid_recipient_planned_bags_valid') then
    alter table public.aid_recipients add constraint aid_recipient_planned_bags_valid check (
      planned_bags is null or (program = 'zakat' and planned_bags between 1 and 1000000)
    );
  end if;
end $$;

create or replace function public.aid_import_zakat_recipients(p_rows jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  item jsonb;
  row_no integer := 0;
  inserted integer := 0;
  skipped integer := 0;
  v_name text;
  v_address text;
  v_asnaf text;
  v_bags integer;
  v_notes text;
begin
  if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN'; end if;
  if p_rows is null or jsonb_typeof(p_rows) <> 'array' then raise exception 'Data impor harus berupa daftar penerima.'; end if;
  if jsonb_array_length(p_rows) not between 1 and 1000 or octet_length(p_rows::text) > 2000000 then
    raise exception 'Impor harus berisi 1 sampai 1.000 penerima (maksimal 2 MB data).';
  end if;
  -- Serialize imports: retrying or importing concurrently cannot insert the same name/address twice.
  perform pg_advisory_xact_lock(740021, 1);
  for item in select value from jsonb_array_elements(p_rows) loop
    row_no := row_no + 1;
    if jsonb_typeof(item) <> 'object'
       or jsonb_typeof(item->'name') is distinct from 'string'
       or jsonb_typeof(item->'address') is distinct from 'string'
       or jsonb_typeof(item->'asnaf') is distinct from 'string' then
      raise exception 'Data penerima urutan % tidak lengkap.', row_no;
    end if;
    v_name := btrim(regexp_replace(item->>'name', '[[:space:]]+', ' ', 'g'));
    v_address := btrim(regexp_replace(item->>'address', '[[:space:]]+', ' ', 'g'));
    v_asnaf := item->>'asnaf';
    if length(v_name) not between 1 and 150 or v_name !~ '[[:alpha:]]'
       or length(v_address) not between 1 and 1000
       or v_asnaf not in ('fakir','miskin','amil','mualaf','riqab','gharimin','fisabilillah','ibnu_sabil') then
      raise exception 'Nama, alamat, atau status penerima urutan % tidak valid.', row_no;
    end if;
    v_bags := null;
    if item ? 'planned_bags' and jsonb_typeof(item->'planned_bags') <> 'null' then
      if jsonb_typeof(item->'planned_bags') <> 'number' then
        raise exception 'Jumlah kantong penerima urutan % harus bilangan bulat atau kosong.', row_no;
      end if;
      if (item->>'planned_bags')::numeric not between 1 and 1000000
         or trunc((item->>'planned_bags')::numeric) <> (item->>'planned_bags')::numeric then
        raise exception 'Jumlah kantong penerima urutan % harus 1 sampai 1.000.000.', row_no;
      end if;
      v_bags := (item->>'planned_bags')::numeric::integer;
    end if;
    if item ? 'notes' and jsonb_typeof(item->'notes') not in ('string','null') then
      raise exception 'Catatan penerima urutan % harus teks.', row_no;
    end if;
    v_notes := btrim(coalesce(item->>'notes', ''));
    if length(v_notes) > 2000 then raise exception 'Catatan penerima urutan % maksimal 2.000 karakter.', row_no; end if;
    if exists (
      select 1 from public.aid_recipients r where r.program = 'zakat'
      and lower(btrim(regexp_replace(r.name, '[[:space:]]+', ' ', 'g'))) = lower(v_name)
      and lower(btrim(regexp_replace(r.address, '[[:space:]]+', ' ', 'g'))) = lower(v_address)
    ) then
      skipped := skipped + 1;
    else
      insert into public.aid_recipients(program, name, asnaf, address, planned_bags, notes)
      values ('zakat', v_name, v_asnaf, v_address, v_bags, v_notes);
      inserted := inserted + 1;
    end if;
  end loop;
  return jsonb_build_object('inserted', inserted, 'skipped', skipped);
end $$;

revoke all on function public.aid_import_zakat_recipients(jsonb) from public, anon;
grant execute on function public.aid_import_zakat_recipients(jsonb) to authenticated;

-- Refresh the Data API schema after commit so new columns/RPC become available.
notify pgrst, 'reload schema';


-- Preserve period boundaries when this older setup script is rerun.
do $period_guard$ begin if to_regprocedure('public.aid_secure_period_legacy()') is not null then perform public.aid_secure_period_legacy(); end if; end $period_guard$;
commit;


-- SOURCE: qurban-management.sql
-- Pengelolaan qurban: penerima tanpa asnaf, kantong campuran, alokasi global.
-- Jalankan seluruh file. Aman diulang; catatan hewan dan penyaluran lama tetap ada.
begin;
alter table public.aid_recipients add column if not exists asnaf text;
alter table public.aid_recipients add column if not exists planned_bags integer;
alter table public.aid_recipients drop constraint if exists aid_recipient_planned_bags_valid;
alter table public.aid_recipients add constraint aid_recipient_planned_bags_valid check (planned_bags is null or planned_bags between 1 and 1000000);
alter table public.aid_allocations add column if not exists group_id uuid;
alter table public.aid_deliveries add column if not exists group_id uuid;
create index if not exists aid_allocation_group on public.aid_allocations(group_id);
create index if not exists aid_delivery_group on public.aid_deliveries(group_id);

-- Add mixed packaging receipts, while preserving the existing animal constraints.
do $$ declare c record; begin
  for c in select conname from pg_constraint where conrelid='public.aid_receipts'::regclass and contype='c'
    and pg_get_constraintdef(oid) like '%program%' and pg_get_constraintdef(oid) like '%kind%'
    and pg_get_constraintdef(oid) like '%animal_count%' loop
    execute format('alter table public.aid_receipts drop constraint %I',c.conname);
  end loop;
end $$;
alter table public.aid_receipts add constraint aid_receipt_program_kind_valid check (
  (program='zakat' and kind in ('fitrah','mal') and animal_count=0)
  or (program='qurban' and kind in ('sapi','kambing') and animal_count>0)
  or (program='qurban' and kind='campuran' and animal_count=0)
);

create or replace function public.aid_import_qurban_recipients(p_rows jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare item jsonb; n text; a text; note text; bags integer; inserted integer:=0; skipped integer:=0;
begin
  if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
  if p_rows is null or jsonb_typeof(p_rows)<>'array' then raise exception 'Format impor tidak valid' using errcode='22023'; end if;
  if jsonb_array_length(p_rows) not between 1 and 1000 or octet_length(p_rows::text)>2000000 then raise exception 'Impor harus berisi 1 sampai 1.000 penerima' using errcode='22023'; end if;
  perform pg_advisory_xact_lock(740021,2);
  for item in select value from jsonb_array_elements(p_rows) loop
    if jsonb_typeof(item)<>'object' or jsonb_typeof(item->'name') is distinct from 'string' or jsonb_typeof(item->'address') is distinct from 'string' then raise exception 'Nama dan alamat wajib diisi' using errcode='22023'; end if;
    n:=btrim(regexp_replace(item->>'name','[[:space:]]+',' ','g')); a:=btrim(regexp_replace(item->>'address','[[:space:]]+',' ','g'));
    if length(n) not between 1 and 150 or n !~ '[[:alpha:]]' or length(a) not between 1 and 1000 then raise exception 'Nama atau alamat tidak valid' using errcode='22023'; end if;
    note:=btrim(coalesce(item->>'notes',''));
    if (item ? 'notes' and jsonb_typeof(item->'notes') not in ('string','null')) or length(note)>2000 then raise exception 'Catatan maksimal 2.000 karakter' using errcode='22023'; end if;
    bags:=null;
    if item ? 'planned_bags' and jsonb_typeof(item->'planned_bags')<>'null' then
      if jsonb_typeof(item->'planned_bags')<>'number' then raise exception 'Jumlah kantong harus bilangan bulat' using errcode='22023'; end if;
      if (item->>'planned_bags')::numeric not between 1 and 1000000 or trunc((item->>'planned_bags')::numeric)<>(item->>'planned_bags')::numeric then raise exception 'Jumlah kantong harus 1 sampai 1.000.000' using errcode='22023'; end if;
      bags:=(item->>'planned_bags')::numeric::integer;
    end if;
    if exists(select 1 from public.aid_recipients r where r.program='qurban' and lower(btrim(regexp_replace(r.name,'[[:space:]]+',' ','g')))=lower(n) and lower(btrim(regexp_replace(r.address,'[[:space:]]+',' ','g')))=lower(a)) then skipped:=skipped+1;
    else insert into public.aid_recipients(program,name,address,notes,planned_bags) values('qurban',n,a,note,bags); inserted:=inserted+1; end if;
  end loop;
  return jsonb_build_object('inserted',inserted,'skipped',skipped);
end $$;

create or replace function public.aid_prepare_qurban_global(p_bags integer,p_label text)
returns uuid language plpgsql security definer set search_path='' as $$ declare result uuid; begin
  if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
  if p_bags is null or p_bags not between 1 and 1000000 or p_label is null or length(btrim(p_label)) not between 1 and 150 then raise exception 'Isi jumlah kantong dan keterangan kemasan' using errcode='22023'; end if;
  insert into public.aid_receipts(program,kind,label,animal_count,prepared_bags,created_by) values('qurban','campuran',btrim(p_label),0,p_bags,auth.uid()) returning id into result;
  return result;
end $$;

create or replace function public.aid_allocate_qurban_global(p_team uuid,p_courier uuid,p_quantity integer)
returns uuid language plpgsql security definer set search_path='' as $$
declare r public.aid_receipts; available bigint; take integer; remaining integer:=p_quantity; group_key uuid:=gen_random_uuid();
begin
  if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
  if p_quantity is null or p_quantity not between 1 and 1000000 then raise exception 'Jumlah kantong harus positif' using errcode='22023'; end if;
  if not exists(select 1 from public.aid_couriers c join public.aid_teams t on t.id=c.team_id where c.id=p_courier and t.id=p_team and c.active and t.active) then raise exception 'Tim dan petugas tidak cocok atau tidak aktif' using errcode='22023'; end if;
  -- Locks the source receipts just like aid_allocate; compatible with old allocations.
  for r in select * from public.aid_receipts where program='qurban' and prepared_bags>0 order by created_at,id for update loop
    select r.prepared_bags-coalesce(sum(a.quantity-a.returned_quantity),0) into available from public.aid_allocations a where a.receipt_id=r.id;
    if available>0 then
      take:=least(available,remaining)::integer;
      insert into public.aid_allocations(receipt_id,team_id,courier_id,quantity,group_id,created_by) values(r.id,p_team,p_courier,take,group_key,auth.uid());
      remaining:=remaining-take;
    end if;
    exit when remaining=0;
  end loop;
  if remaining>0 then raise exception 'Stok kantong qurban gabungan tidak mencukupi' using errcode='22023'; end if;
  return group_key;
end $$;

create or replace function public.aid_deliver_qurban_global(p_group uuid,p_recipient uuid,p_quantity integer,p_notes text)
returns uuid language plpgsql security definer set search_path='' as $$
declare a public.aid_allocations; used bigint; available bigint; take integer; remaining integer:=p_quantity; group_key uuid:=gen_random_uuid();
begin
  if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
  if p_quantity is null or p_quantity not between 1 and 1000000 or p_group is null or p_notes is null or length(p_notes)>2000 then raise exception 'Data penyerahan tidak valid' using errcode='22023'; end if;
  if not exists(select 1 from public.aid_recipients where id=p_recipient and program='qurban' and active) then raise exception 'Penerima qurban tidak ditemukan atau tidak aktif' using errcode='22023'; end if;
  for a in select alloc.* from public.aid_allocations alloc join public.aid_receipts r on r.id=alloc.receipt_id where r.program='qurban' and (alloc.group_id=p_group or (alloc.group_id is null and alloc.id=p_group)) order by alloc.id for update of alloc loop
    if not a.closed then
      select coalesce(sum(d.quantity),0) into used from public.aid_deliveries d where d.allocation_id=a.id;
      available:=a.quantity-a.returned_quantity-used;
      if available>0 then
        take:=least(available,remaining)::integer;
        insert into public.aid_deliveries(allocation_id,recipient_id,quantity,notes,group_id,created_by) values(a.id,p_recipient,take,p_notes,group_key,auth.uid());
        remaining:=remaining-take;
      end if;
    end if;
    exit when remaining=0;
  end loop;
  if remaining>0 then raise exception 'Sisa kantong tim tidak mencukupi atau alokasi sudah ditutup' using errcode='22023'; end if;
  return group_key;
end $$;

create or replace function public.aid_close_qurban_allocation(p_group uuid)
returns void language plpgsql security definer set search_path='' as $$ declare a public.aid_allocations; used bigint; changed boolean:=false; begin
  if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
  if p_group is null then raise exception 'Alokasi tidak valid' using errcode='22023'; end if;
  for a in select alloc.* from public.aid_allocations alloc join public.aid_receipts r on r.id=alloc.receipt_id where r.program='qurban' and (alloc.group_id=p_group or (alloc.group_id is null and alloc.id=p_group)) order by alloc.id for update of alloc loop
    if not a.closed then
      perform 1 from public.aid_receipts where id=a.receipt_id for update;
      select coalesce(sum(d.quantity),0) into used from public.aid_deliveries d where d.allocation_id=a.id;
      update public.aid_allocations set closed=true,returned_quantity=a.quantity-used where id=a.id;
      changed:=true;
    end if;
  end loop;
  if not changed then raise exception 'Alokasi tidak ditemukan atau sudah ditutup' using errcode='22023'; end if;
end $$;

create or replace function public.aid_qurban_ready() returns boolean language sql stable security definer set search_path='' as $$ select public.cms_is_admin(); $$;
revoke all on function public.aid_import_qurban_recipients(jsonb),public.aid_prepare_qurban_global(integer,text),public.aid_allocate_qurban_global(uuid,uuid,integer),public.aid_deliver_qurban_global(uuid,uuid,integer,text),public.aid_close_qurban_allocation(uuid),public.aid_qurban_ready() from public,anon;
grant execute on function public.aid_import_qurban_recipients(jsonb),public.aid_prepare_qurban_global(integer,text),public.aid_allocate_qurban_global(uuid,uuid,integer),public.aid_deliver_qurban_global(uuid,uuid,integer,text),public.aid_close_qurban_allocation(uuid),public.aid_qurban_ready() to authenticated;
notify pgrst,'reload schema';

-- Preserve period boundaries when this older setup script is rerun.
do $period_guard$ begin if to_regprocedure('public.aid_secure_period_legacy()') is not null then perform public.aid_secure_period_legacy(); end if; end $period_guard$;
commit;


-- SOURCE: member-delivery-access.sql
-- Jalankan SETELAH setup-all.sql lama, atau gunakan setup-all.sql terbaru.
-- Menjaga data lama; admin anggota hanya dapat mencatat pengantaran timnya.
begin;
alter table public.aid_deliveries add column if not exists group_id uuid;
create index if not exists aid_delivery_request_group on public.aid_deliveries(group_id);
create table if not exists public.aid_member_teams (
 user_id uuid not null references public.cms_admins(user_id) on delete cascade,
 team_id uuid not null references public.aid_teams(id) on delete cascade,
 primary key(user_id,team_id)
);
alter table public.aid_member_teams enable row level security;
revoke all on public.aid_member_teams from public,anon,authenticated;
grant select on public.aid_member_teams to authenticated,service_role;
drop policy if exists delivery_team_read on public.aid_member_teams;
create policy delivery_team_read on public.aid_member_teams for select to authenticated
 using ((select public.cms_is_admin()) or (user_id=auth.uid() and (select public.aid_is_member())));

-- Restrict existing direct table access and management RPCs as well as the UI.
do $$ declare t text; f record; definition text; begin
 foreach t in array array['aid_teams','aid_couriers','aid_recipients','aid_receipts','aid_allocations','aid_deliveries'] loop
  execute format('drop policy if exists member_read on public.%I',t);
  execute format('create policy member_read on public.%I for select to authenticated using ((select public.cms_is_admin()))',t);
 end loop;
 foreach t in array array['aid_teams','aid_couriers','aid_recipients'] loop
  execute format('drop policy if exists member_insert on public.%I',t);
  execute format('drop policy if exists member_update on public.%I',t);
  execute format('create policy member_insert on public.%I for insert to authenticated with check ((select public.cms_is_admin()))',t);
  execute format('create policy member_update on public.%I for update to authenticated using ((select public.cms_is_admin())) with check ((select public.cms_is_admin()))',t);
 end loop;
 for f in select p.oid from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname='public' and p.proname=any(array['aid_receive','aid_prepare','aid_allocate','aid_deliver','aid_close_allocation','aid_import_zakat_recipients','aid_import_qurban_recipients','aid_prepare_qurban_global','aid_allocate_qurban_global','aid_deliver_qurban_global','aid_close_qurban_allocation','aid_qurban_ready']) loop
  definition:=pg_get_functiondef(f.oid);
  if position('public.aid_is_member()' in definition)>0 then execute replace(definition,'public.aid_is_member()','public.cms_is_admin()');
  elsif position('public.cms_is_admin()' in definition)=0 then raise exception 'Fungsi pengelolaan belum dikenal. Perbarui setup-all.sql terlebih dahulu'; end if;
 end loop;
end $$;
drop policy if exists aid_photo_read on storage.objects;
drop policy if exists aid_photo_upload on storage.objects;
create policy aid_photo_read on storage.objects for select to authenticated using(bucket_id='aid-private' and (select public.cms_is_admin()));
create policy aid_photo_upload on storage.objects for insert to authenticated with check(bucket_id='aid-private' and (storage.foldername(name))[1]='recipients' and (select public.cms_is_admin()));

create or replace function public.aid_delivery_ready() returns boolean language sql stable security definer set search_path='' as $$ select public.aid_is_member(); $$;
create or replace function public.aid_delivery_team_allowed(p_team uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.aid_teams t where t.id=p_team and t.active and (public.cms_is_admin() or exists(
  select 1 from public.aid_member_teams mt join public.cms_admins m on m.user_id=mt.user_id
  where mt.team_id=t.id and m.user_id=auth.uid() and m.role='admin' and m.active)));
$$;
create or replace function public.aid_delivery_team_settings() returns jsonb language plpgsql stable security definer set search_path='' as $$ begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 return jsonb_build_object(
  'teams',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name) order by name) from public.aid_teams where active),'[]'::jsonb),
  'members',coalesce((select jsonb_agg(jsonb_build_object('user_id',user_id,'name',display_name,'active',active) order by display_name) from public.cms_admins where role='admin'),'[]'::jsonb),
  'assignments',coalesce((select jsonb_agg(jsonb_build_object('user_id',user_id,'team_id',team_id)) from public.aid_member_teams),'[]'::jsonb));
end $$;
create or replace function public.aid_set_delivery_teams(p_user uuid,p_teams uuid[]) returns void language plpgsql security definer set search_path='' as $$ begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 if p_user is null or p_teams is null or cardinality(p_teams)>30 then raise exception 'Penugasan tim tidak valid'; end if;
 perform 1 from public.cms_admins where user_id=p_user and role='admin' for update;
 if not found then raise exception 'Pilih akun admin anggota'; end if;
 if exists(select 1 from unnest(p_teams) team_id where team_id is null or not exists(select 1 from public.aid_teams t where t.id=team_id and t.active)) then raise exception 'Tim tidak ditemukan atau tidak aktif'; end if;
 delete from public.aid_member_teams where user_id=p_user;
 insert into public.aid_member_teams(user_id,team_id) select p_user,team_id from (select distinct unnest(p_teams) team_id) t;
end $$;

create or replace function public.aid_delivery_workspace(p_program text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare teams jsonb; recipients jsonb; history jsonb; begin
 if not public.aid_is_member() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 if p_program is null or p_program not in ('zakat','qurban') then raise exception 'Program tidak valid'; end if;
 with allocations as (select a.* from public.aid_allocations a join public.aid_receipts r on r.id=a.receipt_id where r.program=p_program),
 delivered as (select a.team_id,sum(d.quantity) quantity from public.aid_deliveries d join allocations a on a.id=d.allocation_id group by a.team_id),
 totals as (select team_id,sum(quantity-returned_quantity) quantity from allocations group by team_id)
 select coalesce(jsonb_agg(jsonb_build_object('id',t.id,'name',t.name,'carried',coalesce(a.quantity,0),'delivered',coalesce(d.quantity,0),'remaining',coalesce(a.quantity,0)-coalesce(d.quantity,0)) order by t.name),'[]'::jsonb)
 into teams from public.aid_teams t left join totals a on a.team_id=t.id left join delivered d on d.team_id=t.id where public.aid_delivery_team_allowed(t.id);
 -- No donors, animal receipts, house photos, recipient profiles or asnaf are exposed.
 if jsonb_array_length(teams)=0 then return jsonb_build_object('teams',teams,'recipients','[]'::jsonb,'history','[]'::jsonb); end if;
 with received as (select d.recipient_id,sum(d.quantity) quantity from public.aid_deliveries d join public.aid_allocations a on a.id=d.allocation_id join public.aid_receipts s on s.id=a.receipt_id where s.program=p_program group by d.recipient_id)
 select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'name',r.name,'address',r.address,'planned_bags',r.planned_bags,'received',coalesce(d.quantity,0)) order by r.name),'[]'::jsonb)
 into recipients from public.aid_recipients r left join received d on d.recipient_id=r.id where r.program=p_program and r.active;
 select coalesce(jsonb_agg(row_to_json(h) order by h.created_at desc),'[]'::jsonb) into history from (
  select coalesce(d.group_id,d.id) id,a.team_id,t.name team,r.name recipient,r.address,sum(d.quantity) quantity,min(d.created_at) created_at,max(d.notes) notes
  from public.aid_deliveries d join public.aid_allocations a on a.id=d.allocation_id join public.aid_receipts s on s.id=a.receipt_id join public.aid_teams t on t.id=a.team_id join public.aid_recipients r on r.id=d.recipient_id
  where s.program=p_program and public.aid_delivery_team_allowed(a.team_id)
  group by coalesce(d.group_id,d.id),a.team_id,t.name,r.name,r.address order by min(d.created_at) desc limit 30
 ) h;
 return jsonb_build_object('teams',teams,'recipients',recipients,'history',history);
end $$;

create or replace function public.aid_record_team_delivery(p_program text,p_team uuid,p_recipient uuid,p_quantity integer,p_notes text,p_request uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare a public.aid_allocations; target public.aid_recipients; used bigint; received bigint; available bigint; take integer; remaining integer:=p_quantity; replay_count bigint; replay_quantity bigint; replay_valid boolean;
begin
 if not public.aid_is_member() or not public.aid_delivery_team_allowed(p_team) then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 if p_program is null or p_program not in ('zakat','qurban') or p_request is null or p_quantity is null or p_quantity not between 1 and 1000000 or p_notes is null or length(p_notes)>2000 then raise exception 'Data pengantaran tidak valid'; end if;
 -- A retry of the same confirmation must not subtract the bags twice.
 perform pg_advisory_xact_lock(hashtextextended('aid-delivery:'||p_request::text,0));
 select count(*),coalesce(sum(d.quantity),0),bool_and(d.created_by=auth.uid() and alloc.team_id=p_team and s.program=p_program and d.recipient_id=p_recipient and d.notes=p_notes)
 into replay_count,replay_quantity,replay_valid from public.aid_deliveries d join public.aid_allocations alloc on alloc.id=d.allocation_id join public.aid_receipts s on s.id=alloc.receipt_id where d.group_id=p_request;
 if replay_count>0 then
  if replay_valid and replay_quantity=p_quantity then return p_request; end if;
  raise exception 'Konfirmasi ini sudah digunakan untuk penyerahan lain';
 end if;
 select * into target from public.aid_recipients where id=p_recipient and active and program=p_program for update;
 if not found then raise exception 'Penerima tidak aktif atau berbeda program'; end if;
 select coalesce(sum(d.quantity),0) into received from public.aid_deliveries d where d.recipient_id=p_recipient;
 if target.planned_bags is not null and received+p_quantity>target.planned_bags then raise exception 'Jumlah melebihi sisa rencana kantong penerima'; end if;
 -- Consume existing allocations only. Members cannot allocate or edit stock.
 for a in select alloc.* from public.aid_allocations alloc join public.aid_receipts s on s.id=alloc.receipt_id
  where alloc.team_id=p_team and s.program=p_program order by alloc.id for update of alloc loop
  if not a.closed then
   select coalesce(sum(d.quantity),0) into used from public.aid_deliveries d where d.allocation_id=a.id;
   available:=a.quantity-a.returned_quantity-used;
   if available>0 then
    take:=least(available,remaining)::integer;
    insert into public.aid_deliveries(allocation_id,recipient_id,quantity,notes,group_id,created_by) values(a.id,p_recipient,take,p_notes,p_request,auth.uid());
    remaining:=remaining-take;
   end if;
  end if;
  exit when remaining=0;
 end loop;
 if remaining>0 then raise exception 'Sisa kantong tim tidak mencukupi atau alokasi sudah ditutup'; end if;
 return p_request;
end $$;
revoke all on function public.aid_delivery_ready(),public.aid_delivery_team_allowed(uuid),public.aid_delivery_team_settings(),public.aid_set_delivery_teams(uuid,uuid[]),public.aid_delivery_workspace(text),public.aid_record_team_delivery(text,uuid,uuid,integer,text,uuid) from public,anon;
grant execute on function public.aid_delivery_ready(),public.aid_delivery_team_allowed(uuid),public.aid_delivery_team_settings(),public.aid_set_delivery_teams(uuid,uuid[]),public.aid_delivery_workspace(text),public.aid_record_team_delivery(text,uuid,uuid,integer,text,uuid) to authenticated;
grant execute on function public.aid_delivery_ready() to service_role;
notify pgrst,'reload schema';

-- Preserve period boundaries when this older setup script is rerun.
do $period_guard$ begin if to_regprocedure('public.aid_secure_period_legacy()') is not null then perform public.aid_secure_period_legacy(); end if; end $period_guard$;
commit;


-- SOURCE: aid-periods.sql
-- Periode zakat/qurban. Jalankan setelah setup-all.sql lama.
-- Tidak menghapus/mengosongkan data. Tahun data lama tidak ditebak.
begin;
create table if not exists public.aid_periods (
 id uuid primary key default gen_random_uuid(),
 program text not null check(program in ('zakat','qurban')),
 year integer, name text not null check(length(name) between 1 and 150),
 active boolean not null default false, legacy boolean not null default false,
 created_at timestamptz not null default now(),
 constraint aid_period_year check((legacy and year is null) or (not legacy and year between 2000 and 2200 and year is not null)),
 unique(program,year), unique(id,program)
);
create unique index if not exists aid_period_one_active on public.aid_periods(program) where active;
create unique index if not exists aid_period_one_legacy on public.aid_periods(program) where legacy;
alter table public.aid_periods enable row level security;
revoke all on public.aid_periods from public,anon,authenticated;
grant select on public.aid_periods to anon,authenticated,service_role;
drop policy if exists period_metadata_read on public.aid_periods;
create policy period_metadata_read on public.aid_periods for select to anon,authenticated using(true);

alter table public.aid_recipients add column if not exists period_id uuid;
alter table public.aid_recipients add column if not exists planned_amount bigint check(planned_amount between 1 and 1000000000000);
alter table public.aid_receipts add column if not exists period_id uuid;
alter table public.aid_allocations add column if not exists period_id uuid;
alter table public.aid_deliveries add column if not exists period_id uuid;
drop trigger if exists aid_period_guard on public.aid_recipients;
drop trigger if exists aid_period_guard on public.aid_receipts;
drop trigger if exists aid_period_guard on public.aid_allocations;
drop trigger if exists aid_period_guard on public.aid_deliveries;

insert into public.aid_periods(program,name,legacy)
select p,'Arsip data lama '||p,true from unnest(array['zakat','qurban']) p
where not exists(select 1 from public.aid_periods x where x.program=p and x.legacy)
and (not exists(select 1 from public.aid_periods x where x.program=p)
 or exists(select 1 from public.aid_recipients r where r.program=p and r.period_id is null)
 or exists(select 1 from public.aid_receipts r where r.program=p and r.period_id is null));
update public.aid_periods p set active=true where p.legacy and not exists(select 1 from public.aid_periods x where x.program=p.program and x.active);
update public.aid_recipients r set period_id=p.id from public.aid_periods p where r.period_id is null and p.program=r.program and p.legacy;
update public.aid_receipts r set period_id=p.id from public.aid_periods p where r.period_id is null and p.program=r.program and p.legacy;
update public.aid_allocations a set period_id=r.period_id from public.aid_receipts r where a.period_id is null and r.id=a.receipt_id;
update public.aid_deliveries d set period_id=a.period_id from public.aid_allocations a where d.period_id is null and a.id=d.allocation_id;

alter table public.aid_recipients alter column period_id set not null;
alter table public.aid_receipts alter column period_id set not null;
alter table public.aid_allocations alter column period_id set not null;
alter table public.aid_deliveries alter column period_id set not null;
create unique index if not exists aid_recipient_period_key on public.aid_recipients(id,period_id);
create unique index if not exists aid_receipt_period_key on public.aid_receipts(id,period_id);
create unique index if not exists aid_allocation_period_key on public.aid_allocations(id,period_id);
do $$ begin
 if not exists(select 1 from pg_constraint where conname='aid_recipient_period_fk' and conrelid='public.aid_recipients'::regclass) then
  alter table public.aid_recipients add constraint aid_recipient_period_fk foreign key(period_id,program) references public.aid_periods(id,program);
  alter table public.aid_receipts add constraint aid_receipt_period_fk foreign key(period_id,program) references public.aid_periods(id,program);
  alter table public.aid_allocations add constraint aid_allocation_period_fk foreign key(receipt_id,period_id) references public.aid_receipts(id,period_id);
  alter table public.aid_deliveries add constraint aid_delivery_allocation_period_fk foreign key(allocation_id,period_id) references public.aid_allocations(id,period_id);
  alter table public.aid_deliveries add constraint aid_delivery_recipient_period_fk foreign key(recipient_id,period_id) references public.aid_recipients(id,period_id);
 end if;
end $$;
create index if not exists aid_recipient_period on public.aid_recipients(period_id);
create index if not exists aid_receipt_period on public.aid_receipts(period_id);
create index if not exists aid_allocation_period on public.aid_allocations(period_id);
create index if not exists aid_delivery_period on public.aid_deliveries(period_id);

create or replace function public.aid_require_period(p_program text,p_period uuid,p_write boolean default false)
returns uuid language plpgsql security definer set search_path='' as $$ declare target public.aid_periods; begin
 if p_program is null or p_program not in ('zakat','qurban') then raise exception 'Program tidak valid'; end if;
 select * into target from public.aid_periods where program=p_program and (id=p_period or (p_period is null and active));
 if not found then raise exception 'Periode program tidak ditemukan'; end if;
 if p_write then
  select * into target from public.aid_periods where id=target.id for share;
  if not target.active then raise exception 'AID_PERIOD_ARCHIVED: Periode sudah menjadi arsip. Muat ulang dan pilih periode aktif.' using errcode='55000'; end if;
 end if;
 return target.id;
end $$;
revoke all on function public.aid_require_period(text,uuid,boolean) from public,anon,authenticated;

create or replace function public.aid_guard_period() returns trigger language plpgsql security definer set search_path='' as $$
declare pid uuid; prog text; begin
 if TG_OP='DELETE' then pid:=old.period_id;
 else
  if TG_OP='UPDATE' and new.period_id is distinct from old.period_id then raise exception 'Catatan tidak dapat dipindahkan antarperiode'; end if;
  if TG_TABLE_NAME in ('aid_recipients','aid_receipts') then
   prog:=new.program;
   pid:=public.aid_require_period(prog,new.period_id,true);
  elsif TG_TABLE_NAME='aid_allocations' then
   select period_id into pid from public.aid_receipts where id=new.receipt_id;
  else
   select period_id into pid from public.aid_allocations where id=new.allocation_id;
  end if;
  if pid is null then raise exception 'Sumber pencatatan tidak ditemukan'; end if;
  if new.period_id is not null and new.period_id<>pid then raise exception 'Sumber berbeda periode'; end if;
  new.period_id:=pid;
 end if;
 select program into prog from public.aid_periods where id=pid;
 perform public.aid_require_period(prog,pid,true);
 if TG_OP='DELETE' then return old; end if;
 return new;
end $$;
do $$ declare tab text; begin
 foreach tab in array array['aid_recipients','aid_receipts','aid_allocations','aid_deliveries'] loop
  execute format('create trigger aid_period_guard before insert or update or delete on public.%I for each row execute function public.aid_guard_period()',tab);
 end loop;
end $$;

create or replace function public.aid_periods_ready() returns boolean language sql stable security definer set search_path='' as $$ select true; $$;
create or replace function public.aid_list_periods(p_program text) returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(p) order by p.active desc,p.year desc nulls last,p.created_at desc),'[]'::jsonb) from public.aid_periods p where p.program=p_program;
$$;
create or replace function public.aid_create_period(p_program text,p_year integer) returns uuid language plpgsql security definer set search_path='' as $$ declare result uuid; begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 if p_program is null or p_program not in ('zakat','qurban') or p_year is null or p_year not between 2000 and 2200 then raise exception 'Isi tahun periode 2000-2200'; end if;
 perform pg_advisory_xact_lock(hashtextextended('aid-period:'||p_program,0));
 if exists(select 1 from public.aid_periods where program=p_program and year=p_year) then raise exception 'Periode tahun ini sudah ada. Pilih dari daftar periode.'; end if;
 update public.aid_periods set active=false where program=p_program and active;
 insert into public.aid_periods(program,year,name,active) values(p_program,p_year,(case p_program when 'zakat' then 'Zakat Ramadan ' else 'Qurban ' end)||p_year,true) returning id into result;
 return result;
end $$;
create or replace function public.aid_activate_period(p_period uuid) returns void language plpgsql security definer set search_path='' as $$ declare prog text; begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 select program into prog from public.aid_periods where id=p_period;
 if not found then raise exception 'Periode tidak ditemukan'; end if;
 perform pg_advisory_xact_lock(hashtextextended('aid-period:'||prog,0));
 update public.aid_periods set active=false where program=prog and active and id<>p_period;
 update public.aid_periods set active=true where id=p_period;
end $$;
create or replace function public.aid_label_legacy_period(p_period uuid,p_year integer) returns void language plpgsql security definer set search_path='' as $$ declare prog text; begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 if p_year is null or p_year not between 2000 and 2200 then raise exception 'Isi tahun periode 2000-2200'; end if;
 select program into prog from public.aid_periods where id=p_period and legacy;
 if not found then raise exception 'Pilih arsip data lama yang belum memiliki tahun'; end if;
 perform pg_advisory_xact_lock(hashtextextended('aid-period:'||prog,0));
 if exists(select 1 from public.aid_periods where program=prog and year=p_year) then raise exception 'Periode tahun ini sudah ada'; end if;
 update public.aid_periods set year=p_year,legacy=false,name=(case prog when 'zakat' then 'Zakat Ramadan ' else 'Qurban ' end)||p_year where id=p_period;
end $$;

-- ID-based mutations reuse existing stock arithmetic, behind period checks.
create or replace function public.aid_period_receive(p_program text,p_kind text,p_label text,p_donor text,p_animals integer,p_bags integer,p_period uuid)
returns uuid language plpgsql security definer set search_path='' as $$ declare pid uuid; result uuid; begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 pid:=public.aid_require_period(p_program,p_period,true);
 insert into public.aid_receipts(program,kind,label,donor,animal_count,prepared_bags,created_by,period_id) values(p_program,p_kind,trim(p_label),trim(p_donor),p_animals,p_bags,auth.uid(),pid) returning id into result;
 return result;
end $$;
create or replace function public.aid_period_prepare(p_receipt uuid,p_bags integer,p_period uuid) returns void language plpgsql security definer set search_path='' as $$ declare prog text; begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 select program into prog from public.aid_receipts where id=p_receipt and period_id=p_period;
 if not found then raise exception 'Penerimaan tidak ditemukan pada periode ini'; end if;
 perform public.aid_require_period(prog,p_period,true);perform public.aid_prepare(p_receipt,p_bags);
end $$;
create or replace function public.aid_period_allocate(p_receipt uuid,p_team uuid,p_courier uuid,p_quantity integer,p_period uuid) returns uuid language plpgsql security definer set search_path='' as $$ declare prog text; begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 select program into prog from public.aid_receipts where id=p_receipt and period_id=p_period;
 if not found then raise exception 'Penerimaan tidak ditemukan pada periode ini'; end if;
 perform public.aid_require_period(prog,p_period,true);return public.aid_allocate(p_receipt,p_team,p_courier,p_quantity);
end $$;
create or replace function public.aid_period_deliver(p_allocation uuid,p_recipient uuid,p_quantity integer,p_notes text,p_period uuid) returns uuid language plpgsql security definer set search_path='' as $$ declare prog text; target public.aid_recipients; received bigint; begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 select program into prog from public.aid_periods where id=p_period;
 perform public.aid_require_period(prog,p_period,true);
 if not exists(select 1 from public.aid_allocations where id=p_allocation and period_id=p_period) then raise exception 'Alokasi berbeda periode'; end if;
 select * into target from public.aid_recipients where id=p_recipient and period_id=p_period and active for update;
 if not found then raise exception 'Penerima berbeda periode atau tidak aktif'; end if;
 select coalesce(sum(quantity),0) into received from public.aid_deliveries where recipient_id=p_recipient;
 if target.planned_bags is not null and received+p_quantity>target.planned_bags then raise exception 'Jumlah melebihi sisa rencana kantong penerima'; end if;
 return public.aid_deliver(p_allocation,p_recipient,p_quantity,p_notes);
end $$;
create or replace function public.aid_period_close_allocation(p_allocation uuid,p_period uuid) returns void language plpgsql security definer set search_path='' as $$ declare prog text; begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 select p.program into prog from public.aid_allocations a join public.aid_periods p on p.id=a.period_id where a.id=p_allocation and a.period_id=p_period;
 if not found then raise exception 'Alokasi berbeda periode'; end if;
 perform public.aid_require_period(prog,p_period,true);perform public.aid_close_allocation(p_allocation);
end $$;

create or replace function public.aid_period_import_recipients(p_program text,p_rows jsonb,p_period uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare pid uuid; item jsonb; n text; a text; status text; note text; bags integer; inserted integer:=0; skipped integer:=0; begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 pid:=public.aid_require_period(p_program,p_period,true);
 if p_rows is null or jsonb_typeof(p_rows)<>'array' then raise exception 'Format impor tidak valid'; end if;
 if jsonb_array_length(p_rows) not between 1 and 1000 or octet_length(p_rows::text)>2000000 then raise exception 'Impor harus berisi 1 sampai 1.000 penerima'; end if;
 perform pg_advisory_xact_lock(hashtextextended('aid-period-import:'||pid::text,0));
 for item in select value from jsonb_array_elements(p_rows) loop
  if jsonb_typeof(item)<>'object' or jsonb_typeof(item->'name') is distinct from 'string' or jsonb_typeof(item->'address') is distinct from 'string' then raise exception 'Nama dan alamat wajib diisi'; end if;
  n:=btrim(regexp_replace(item->>'name','[[:space:]]+',' ','g'));a:=btrim(regexp_replace(item->>'address','[[:space:]]+',' ','g'));
  if length(n) not between 1 and 150 or n !~ '[[:alpha:]]' or length(a) not between 1 and 1000 then raise exception 'Nama atau alamat tidak valid'; end if;
  status:=null;
  if p_program='zakat' then
   if jsonb_typeof(item->'asnaf') is distinct from 'string' or item->>'asnaf' not in ('fakir','miskin','amil','mualaf','riqab','gharimin','fisabilillah','ibnu_sabil') then raise exception 'Pilih status penerima zakat'; end if;
   status:=item->>'asnaf';
  end if;
  note:=btrim(coalesce(item->>'notes',''));
  if (item ? 'notes' and jsonb_typeof(item->'notes') not in ('string','null')) or length(note)>2000 then raise exception 'Catatan maksimal 2.000 karakter'; end if;
  bags:=null;
  if item ? 'planned_bags' and jsonb_typeof(item->'planned_bags')<>'null' then
   if jsonb_typeof(item->'planned_bags')<>'number' then raise exception 'Jumlah kantong harus bilangan bulat'; end if;
   if (item->>'planned_bags')::numeric not between 1 and 1000000 or trunc((item->>'planned_bags')::numeric)<>(item->>'planned_bags')::numeric then raise exception 'Jumlah kantong harus 1 sampai 1.000.000'; end if;
   bags:=(item->>'planned_bags')::numeric::integer;
  end if;
  if exists(select 1 from public.aid_recipients r where r.period_id=pid and lower(btrim(regexp_replace(r.name,'[[:space:]]+',' ','g')))=lower(n) and lower(btrim(regexp_replace(r.address,'[[:space:]]+',' ','g')))=lower(a)) then skipped:=skipped+1;
  else insert into public.aid_recipients(program,period_id,name,address,asnaf,notes,planned_bags) values(p_program,pid,n,a,status,note,bags);inserted:=inserted+1;end if;
 end loop;
 return jsonb_build_object('inserted',inserted,'skipped',skipped);
end $$;
create or replace function public.aid_copy_period_recipients(p_source uuid,p_target uuid) returns jsonb language plpgsql security definer set search_path='' as $$ declare prog text; total integer:=0; skipped integer:=0; src public.aid_recipients; begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 if p_source=p_target then raise exception 'Pilih periode sumber yang berbeda'; end if;
 select program into prog from public.aid_periods where id=p_target;
 perform public.aid_require_period(prog,p_target,true);
 if not exists(select 1 from public.aid_periods where id=p_source and program=prog) then raise exception 'Periode sumber berbeda program'; end if;
 perform pg_advisory_xact_lock(hashtextextended('aid-period-import:'||p_target::text,0));
 for src in select * from public.aid_recipients where period_id=p_source and active order by id loop
  if exists(select 1 from public.aid_recipients r where r.period_id=p_target and lower(btrim(regexp_replace(r.name,'[[:space:]]+',' ','g')))=lower(btrim(regexp_replace(src.name,'[[:space:]]+',' ','g'))) and lower(btrim(regexp_replace(r.address,'[[:space:]]+',' ','g')))=lower(btrim(regexp_replace(src.address,'[[:space:]]+',' ','g')))) then skipped:=skipped+1;
  else insert into public.aid_recipients(program,period_id,name,address,asnaf,notes,planned_bags,planned_amount) values(prog,p_target,src.name,src.address,src.asnaf,src.notes,src.planned_bags,src.planned_amount);total:=total+1;end if;
 end loop;
 return jsonb_build_object('inserted',total,'skipped',skipped);
end $$;


create or replace function public.aid_period_prepare_qurban_global(p_bags integer,p_label text,p_period uuid)
returns uuid language plpgsql security definer set search_path='' as $$ declare v_period uuid; result uuid; begin
  if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 v_period:=public.aid_require_period('qurban',p_period,true);
  if p_bags is null or p_bags not between 1 and 1000000 or p_label is null or length(btrim(p_label)) not between 1 and 150 then raise exception 'Isi jumlah kantong dan keterangan kemasan' using errcode='22023'; end if;
  insert into public.aid_receipts(program,kind,label,animal_count,prepared_bags,created_by,period_id) values('qurban','campuran',btrim(p_label),0,p_bags,auth.uid(),v_period) returning id into result;
  return result;
end $$;

create or replace function public.aid_period_allocate_qurban_global(p_team uuid,p_courier uuid,p_quantity integer,p_period uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare v_period uuid; r public.aid_receipts; available bigint; take integer; remaining integer:=p_quantity; group_key uuid:=gen_random_uuid();
begin
  if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 v_period:=public.aid_require_period('qurban',p_period,true);
  if p_quantity is null or p_quantity not between 1 and 1000000 then raise exception 'Jumlah kantong harus positif' using errcode='22023'; end if;
  if not exists(select 1 from public.aid_couriers c join public.aid_teams t on t.id=c.team_id where c.id=p_courier and t.id=p_team and c.active and t.active) then raise exception 'Tim dan petugas tidak cocok atau tidak aktif' using errcode='22023'; end if;
  -- Locks the source receipts just like aid_allocate; compatible with old allocations.
  for r in select * from public.aid_receipts where program='qurban' and period_id=v_period and prepared_bags>0 order by created_at,id for update loop
    select r.prepared_bags-coalesce(sum(a.quantity-a.returned_quantity),0) into available from public.aid_allocations a where a.receipt_id=r.id;
    if available>0 then
      take:=least(available,remaining)::integer;
      insert into public.aid_allocations(receipt_id,team_id,courier_id,quantity,group_id,created_by) values(r.id,p_team,p_courier,take,group_key,auth.uid());
      remaining:=remaining-take;
    end if;
    exit when remaining=0;
  end loop;
  if remaining>0 then raise exception 'Stok kantong qurban gabungan tidak mencukupi' using errcode='22023'; end if;
  return group_key;
end $$;

create or replace function public.aid_period_deliver_qurban_global(p_group uuid,p_recipient uuid,p_quantity integer,p_notes text,p_period uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare v_period uuid; target public.aid_recipients; received bigint; a public.aid_allocations; used bigint; available bigint; take integer; remaining integer:=p_quantity; group_key uuid:=gen_random_uuid();
begin
  if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 v_period:=public.aid_require_period('qurban',p_period,true);
 select * into target from public.aid_recipients where id=p_recipient and period_id=v_period and active for update;
 if not found then raise exception 'Penerima berbeda periode atau tidak aktif'; end if;
 select coalesce(sum(quantity),0) into received from public.aid_deliveries where recipient_id=p_recipient;
 if target.planned_bags is not null and received+p_quantity>target.planned_bags then raise exception 'Jumlah melebihi sisa rencana kantong penerima'; end if;
  if p_quantity is null or p_quantity not between 1 and 1000000 or p_group is null or p_notes is null or length(p_notes)>2000 then raise exception 'Data penyerahan tidak valid' using errcode='22023'; end if;
  if not exists(select 1 from public.aid_recipients where id=p_recipient and program='qurban' and active) then raise exception 'Penerima qurban tidak ditemukan atau tidak aktif' using errcode='22023'; end if;
  for a in select alloc.* from public.aid_allocations alloc join public.aid_receipts r on r.id=alloc.receipt_id where r.program='qurban' and r.period_id=v_period and (alloc.group_id=p_group or (alloc.group_id is null and alloc.id=p_group)) order by alloc.id for update of alloc loop
    if not a.closed then
      select coalesce(sum(d.quantity),0) into used from public.aid_deliveries d where d.allocation_id=a.id;
      available:=a.quantity-a.returned_quantity-used;
      if available>0 then
        take:=least(available,remaining)::integer;
        insert into public.aid_deliveries(allocation_id,recipient_id,quantity,notes,group_id,created_by) values(a.id,p_recipient,take,p_notes,group_key,auth.uid());
        remaining:=remaining-take;
      end if;
    end if;
    exit when remaining=0;
  end loop;
  if remaining>0 then raise exception 'Sisa kantong tim tidak mencukupi atau alokasi sudah ditutup' using errcode='22023'; end if;
  return group_key;
end $$;

create or replace function public.aid_period_close_qurban_allocation(p_group uuid,p_period uuid)
returns void language plpgsql security definer set search_path='' as $$ declare v_period uuid; a public.aid_allocations; used bigint; changed boolean:=false; begin
  if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 v_period:=public.aid_require_period('qurban',p_period,true);
  if p_group is null then raise exception 'Alokasi tidak valid' using errcode='22023'; end if;
  for a in select alloc.* from public.aid_allocations alloc join public.aid_receipts r on r.id=alloc.receipt_id where r.program='qurban' and r.period_id=v_period and (alloc.group_id=p_group or (alloc.group_id is null and alloc.id=p_group)) order by alloc.id for update of alloc loop
    if not a.closed then
      perform 1 from public.aid_receipts where id=a.receipt_id for update;
      select coalesce(sum(d.quantity),0) into used from public.aid_deliveries d where d.allocation_id=a.id;
      update public.aid_allocations set closed=true,returned_quantity=a.quantity-used where id=a.id;
      changed:=true;
    end if;
  end loop;
  if not changed then raise exception 'Alokasi tidak ditemukan atau sudah ditutup' using errcode='22023'; end if;
end $$;

create or replace function public.aid_period_delivery_workspace(p_program text,p_period uuid default null) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare v_period uuid; metadata jsonb; teams jsonb; recipients jsonb; history jsonb; begin
 if not public.aid_is_member() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 if p_program is null or p_program not in ('zakat','qurban') then raise exception 'Program tidak valid'; end if;
 v_period:=public.aid_require_period(p_program,p_period,false);
 select to_jsonb(p) into metadata from public.aid_periods p where p.id=v_period;
 if not (metadata->>'active')::boolean and not public.cms_is_admin() then raise exception 'AID_PERIOD_ARCHIVED: Pilih periode aktif'; end if;
 with allocations as (select a.* from public.aid_allocations a join public.aid_receipts r on r.id=a.receipt_id where r.program=p_program and r.period_id=v_period),
 delivered as (select a.team_id,sum(d.quantity) quantity from public.aid_deliveries d join allocations a on a.id=d.allocation_id group by a.team_id),
 totals as (select team_id,sum(quantity-returned_quantity) quantity from allocations group by team_id)
 select coalesce(jsonb_agg(jsonb_build_object('id',t.id,'name',t.name,'carried',coalesce(a.quantity,0),'delivered',coalesce(d.quantity,0),'remaining',coalesce(a.quantity,0)-coalesce(d.quantity,0)) order by t.name),'[]'::jsonb)
 into teams from public.aid_teams t left join totals a on a.team_id=t.id left join delivered d on d.team_id=t.id where public.aid_delivery_team_allowed(t.id);
 -- No donors, animal receipts, house photos, recipient profiles or asnaf are exposed.
 if jsonb_array_length(teams)=0 then return jsonb_build_object('period',metadata,'teams',teams,'recipients','[]'::jsonb,'history','[]'::jsonb); end if;
 with received as (select d.recipient_id,sum(d.quantity) quantity from public.aid_deliveries d join public.aid_allocations a on a.id=d.allocation_id join public.aid_receipts s on s.id=a.receipt_id where s.program=p_program and s.period_id=v_period group by d.recipient_id)
 select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'name',r.name,'address',r.address,'planned_bags',r.planned_bags,'received',coalesce(d.quantity,0)) order by r.name),'[]'::jsonb)
 into recipients from public.aid_recipients r left join received d on d.recipient_id=r.id where r.program=p_program and r.period_id=v_period and r.active;
 select coalesce(jsonb_agg(row_to_json(h) order by h.created_at desc),'[]'::jsonb) into history from (
  select coalesce(d.group_id,d.id) id,a.team_id,t.name team,r.name recipient,r.address,sum(d.quantity) quantity,min(d.created_at) created_at,max(d.notes) notes
  from public.aid_deliveries d join public.aid_allocations a on a.id=d.allocation_id join public.aid_receipts s on s.id=a.receipt_id join public.aid_teams t on t.id=a.team_id join public.aid_recipients r on r.id=d.recipient_id
  where s.program=p_program and s.period_id=v_period and public.aid_delivery_team_allowed(a.team_id)
  group by coalesce(d.group_id,d.id),a.team_id,t.name,r.name,r.address order by min(d.created_at) desc limit 30
 ) h;
 return jsonb_build_object('period',metadata,'teams',teams,'recipients',recipients,'history',history);
end $$;

create or replace function public.aid_period_record_team_delivery(p_program text,p_team uuid,p_recipient uuid,p_quantity integer,p_notes text,p_request uuid,p_period uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare v_period uuid; a public.aid_allocations; target public.aid_recipients; used bigint; received bigint; available bigint; take integer; remaining integer:=p_quantity; replay_count bigint; replay_quantity bigint; replay_valid boolean;
begin
 if not public.aid_is_member() or not public.aid_delivery_team_allowed(p_team) then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 if p_program is null or p_program not in ('zakat','qurban') or p_request is null or p_quantity is null or p_quantity not between 1 and 1000000 or p_notes is null or length(p_notes)>2000 then raise exception 'Data pengantaran tidak valid'; end if;
 v_period:=public.aid_require_period(p_program,p_period,true);
 -- A retry of the same confirmation must not subtract the bags twice.
 perform pg_advisory_xact_lock(hashtextextended('aid-delivery:'||p_request::text,0));
 select count(*),coalesce(sum(d.quantity),0),bool_and(d.created_by=auth.uid() and alloc.team_id=p_team and s.program=p_program and s.period_id=v_period and d.recipient_id=p_recipient and d.notes=p_notes)
 into replay_count,replay_quantity,replay_valid from public.aid_deliveries d join public.aid_allocations alloc on alloc.id=d.allocation_id join public.aid_receipts s on s.id=alloc.receipt_id where d.group_id=p_request;
 if replay_count>0 then
  if replay_valid and replay_quantity=p_quantity then return p_request; end if;
  raise exception 'Konfirmasi ini sudah digunakan untuk penyerahan lain';
 end if;
 select * into target from public.aid_recipients where id=p_recipient and active and program=p_program and period_id=v_period for update;
 if not found then raise exception 'Penerima tidak aktif atau berbeda program'; end if;
 select coalesce(sum(d.quantity),0) into received from public.aid_deliveries d where d.recipient_id=p_recipient;
 if target.planned_bags is not null and received+p_quantity>target.planned_bags then raise exception 'Jumlah melebihi sisa rencana kantong penerima'; end if;
 -- Consume existing allocations only. Members cannot allocate or edit stock.
 for a in select alloc.* from public.aid_allocations alloc join public.aid_receipts s on s.id=alloc.receipt_id
  where alloc.team_id=p_team and s.program=p_program and s.period_id=v_period order by alloc.id for update of alloc loop
  if not a.closed then
   select coalesce(sum(d.quantity),0) into used from public.aid_deliveries d where d.allocation_id=a.id;
   available:=a.quantity-a.returned_quantity-used;
   if available>0 then
    take:=least(available,remaining)::integer;
    insert into public.aid_deliveries(allocation_id,recipient_id,quantity,notes,group_id,created_by) values(a.id,p_recipient,take,p_notes,p_request,auth.uid());
    remaining:=remaining-take;
   end if;
  end if;
  exit when remaining=0;
 end loop;
 if remaining>0 then raise exception 'Sisa kantong tim tidak mencukupi atau alokasi sudah ditutup'; end if;
 return p_request;
end $$;

create or replace function public.aid_period_public_summary(p_program text,p_period uuid default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$ declare v_period uuid; begin
 v_period:=public.aid_require_period(p_program,p_period,false);
 return (
 with receipts as (select * from public.aid_receipts where program=p_program and period_id=v_period),
 allocations as (select a.* from public.aid_allocations a join receipts r on r.id=a.receipt_id),
 deliveries as (select d.* from public.aid_deliveries d join allocations a on a.id=d.allocation_id)
 select jsonb_build_object('period',(select to_jsonb(p) from public.aid_periods p where p.id=v_period),'prepared',coalesce((select sum(prepared_bags) from receipts),0),
 'available',coalesce((select sum(prepared_bags) from receipts),0)-coalesce((select sum(quantity-returned_quantity) from allocations),0),
 'inTransit',coalesce((select sum(quantity-returned_quantity) from allocations),0)-coalesce((select sum(quantity) from deliveries),0),
 'delivered',coalesce((select sum(quantity) from deliveries),0),'recipients',(select count(distinct recipient_id) from deliveries),
 'cows',coalesce((select sum(animal_count) from receipts where kind='sapi'),0), 'goats',coalesce((select sum(animal_count) from receipts where kind='kambing'),0))
 );
end $$;

-- Older RPCs are private implementation details after activation. Keep the
-- old public totals endpoint compatible, but scope it to the current period.
create or replace function public.aid_secure_period_legacy() returns void language plpgsql set search_path='' as $secure$
declare f record; begin
 for f in select p.oid::regprocedure signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname=any(array[
  'aid_receive','aid_prepare','aid_allocate','aid_deliver','aid_close_allocation',
  'aid_import_zakat_recipients','aid_import_qurban_recipients','aid_prepare_qurban_global',
  'aid_allocate_qurban_global','aid_deliver_qurban_global','aid_close_qurban_allocation',
  'aid_delivery_workspace','aid_record_team_delivery']) loop
  execute format('revoke all on function %s from public,anon,authenticated',f.signature);
 end loop;
 execute $definition$create or replace function public.aid_public_summary(p_program text) returns jsonb language sql stable security definer set search_path='' as $$ select public.aid_period_public_summary(p_program,null); $$;$definition$;
end $secure$;
revoke all on function public.aid_secure_period_legacy() from public,anon,authenticated;
select public.aid_secure_period_legacy();
do $$ declare f record; begin
 for f in select p.oid::regprocedure signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and (p.proname like 'aid_period_%' or p.proname in ('aid_create_period','aid_activate_period','aid_label_legacy_period','aid_copy_period_recipients')) loop
  execute format('revoke all on function %s from public,anon,authenticated',f.signature);
  execute format('grant execute on function %s to authenticated',f.signature);
 end loop;
end $$;
revoke all on function public.aid_guard_period() from public,anon,authenticated;
revoke all on function public.aid_list_periods(text),public.aid_periods_ready() from public;
grant execute on function public.aid_list_periods(text),public.aid_periods_ready() to anon,authenticated,service_role;
grant execute on function public.aid_period_public_summary(text,uuid),public.aid_public_summary(text) to anon,authenticated;
notify pgrst,'reload schema';
commit;


-- SOURCE: zakat-mal-cash.sql
-- Zakat mal dalam rupiah. Jalankan setelah aid-periods.sql, atau setup-all.sql terbaru.
-- Tidak mengonversi catatan kantong lama menjadi uang.
begin;
alter table public.aid_recipients add column if not exists planned_amount bigint check(planned_amount between 1 and 1000000000000);
create table if not exists public.aid_cash_receipts (
 id uuid primary key default gen_random_uuid(), program text not null default 'zakat' check(program='zakat'),
 period_id uuid not null, label text not null check(length(btrim(label)) between 1 and 150),
 donor text not null default '' check(length(donor)<=150), amount bigint not null check(amount between 1 and 1000000000000),
 created_at timestamptz not null default now(), created_by uuid references auth.users(id),
 unique(id,period_id), foreign key(period_id,program) references public.aid_periods(id,program)
);
create table if not exists public.aid_cash_allocations (
 id uuid primary key default gen_random_uuid(),period_id uuid not null,
 receipt_id uuid not null,team_id uuid not null references public.aid_teams(id),courier_id uuid not null references public.aid_couriers(id),
 amount bigint not null check(amount between 1 and 1000000000000),returned_amount bigint not null default 0 check(returned_amount between 0 and amount),
 closed boolean not null default false,created_at timestamptz not null default now(),created_by uuid references auth.users(id),
 unique(id,period_id),foreign key(receipt_id,period_id) references public.aid_cash_receipts(id,period_id)
);
create table if not exists public.aid_cash_deliveries (
 id uuid primary key default gen_random_uuid(),period_id uuid not null,allocation_id uuid not null,recipient_id uuid not null,
 amount bigint not null check(amount between 1 and 1000000000000),notes text not null default '' check(length(notes)<=2000),
 request_id uuid not null,created_at timestamptz not null default now(),created_by uuid not null references auth.users(id),
 foreign key(allocation_id,period_id) references public.aid_cash_allocations(id,period_id),
 foreign key(recipient_id,period_id) references public.aid_recipients(id,period_id)
);
create index if not exists aid_cash_receipt_period on public.aid_cash_receipts(period_id);
create index if not exists aid_cash_allocation_receipt on public.aid_cash_allocations(receipt_id);
create index if not exists aid_cash_allocation_period_team on public.aid_cash_allocations(period_id,team_id);
create index if not exists aid_cash_delivery_allocation on public.aid_cash_deliveries(allocation_id);
create index if not exists aid_cash_delivery_recipient on public.aid_cash_deliveries(recipient_id);
create index if not exists aid_cash_delivery_request on public.aid_cash_deliveries(request_id);
do $$ declare tab text;begin
 foreach tab in array array['aid_cash_receipts','aid_cash_allocations','aid_cash_deliveries'] loop
  execute format('alter table public.%I enable row level security',tab);
  execute format('revoke all on public.%I from public,anon,authenticated',tab);
  execute format('grant select on public.%I to authenticated,service_role',tab);
  execute format('drop policy if exists cash_super_read on public.%I',tab);
  execute format('create policy cash_super_read on public.%I for select to authenticated using ((select public.cms_is_admin()))',tab);
 end loop;
end $$;
create or replace function public.aid_cash_guard() returns trigger language plpgsql security definer set search_path='' as $$ begin
 if TG_OP='UPDATE' and new.period_id is distinct from old.period_id then raise exception 'Catatan tidak dapat dipindahkan antarperiode';end if;
 perform public.aid_require_period('zakat',case when TG_OP='DELETE' then old.period_id else new.period_id end,true);
 if TG_OP='DELETE' then return old;end if;return new;
end $$;
do $$ declare tab text;begin
 foreach tab in array array['aid_cash_receipts','aid_cash_allocations','aid_cash_deliveries'] loop
  execute format('drop trigger if exists cash_period_guard on public.%I',tab);
  execute format('create trigger cash_period_guard before insert or update or delete on public.%I for each row execute function public.aid_cash_guard()',tab);
 end loop;
end $$;

-- Freeze the old mal-in-bags path. Existing rows stay available as legacy history.
create or replace function public.aid_reject_mal_bags() returns trigger language plpgsql security definer set search_path='' as $$ declare is_mal boolean;begin
 if TG_TABLE_NAME='aid_receipts' then is_mal:=new.program='zakat' and new.kind='mal';
 elsif TG_TABLE_NAME='aid_allocations' then select program='zakat' and kind='mal' into is_mal from public.aid_receipts where id=new.receipt_id;
 else select r.program='zakat' and r.kind='mal' into is_mal from public.aid_allocations a join public.aid_receipts r on r.id=a.receipt_id where a.id=new.allocation_id;end if;
 if is_mal then raise exception 'Zakat mal dicatat dalam rupiah. Gunakan formulir Zakat mal (uang).';end if;return new;
end $$;
do $$ declare tab text;begin
 foreach tab in array array['aid_receipts','aid_allocations','aid_deliveries'] loop
  execute format('drop trigger if exists reject_mal_bags on public.%I',tab);
  execute format('create trigger reject_mal_bags before insert or update on public.%I for each row execute function public.aid_reject_mal_bags()',tab);
 end loop;
end $$;

create or replace function public.aid_cash_ready() returns boolean language sql stable security definer set search_path='' as $$select true;$$;
create or replace function public.aid_cash_receive(p_period uuid,p_label text,p_donor text,p_amount bigint) returns uuid language plpgsql security definer set search_path='' as $$declare result uuid;begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501';end if;
 perform public.aid_require_period('zakat',p_period,true);
 insert into public.aid_cash_receipts(period_id,label,donor,amount,created_by) values(p_period,btrim(p_label),btrim(p_donor),p_amount,auth.uid()) returning id into result;return result;
end $$;
create or replace function public.aid_cash_allocate(p_period uuid,p_receipt uuid,p_team uuid,p_courier uuid,p_amount bigint) returns uuid language plpgsql security definer set search_path='' as $$declare r public.aid_cash_receipts;used numeric;result uuid;begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501';end if;
 perform public.aid_require_period('zakat',p_period,true);
 if p_amount is null or p_amount not between 1 and 1000000000000 then raise exception 'Isi nominal rupiah bulat positif';end if;
 select * into r from public.aid_cash_receipts where id=p_receipt and period_id=p_period for update;
 if not found then raise exception 'Penerimaan berbeda periode';end if;
 if not exists(select 1 from public.aid_couriers c join public.aid_teams t on t.id=c.team_id where c.id=p_courier and t.id=p_team and c.active and t.active) then raise exception 'Tim dan petugas tidak cocok atau tidak aktif';end if;
 select coalesce(sum(amount-returned_amount),0) into used from public.aid_cash_allocations where receipt_id=p_receipt;
 if p_amount>r.amount-used then raise exception 'Saldo zakat mal tidak mencukupi';end if;
 insert into public.aid_cash_allocations(period_id,receipt_id,team_id,courier_id,amount,created_by) values(p_period,p_receipt,p_team,p_courier,p_amount,auth.uid()) returning id into result;return result;
end $$;

create or replace function public.aid_cash_confirm(p_period uuid,p_team uuid,p_recipient uuid,p_amount bigint,p_notes text,p_request uuid,p_allocation uuid default null)
returns uuid language plpgsql security definer set search_path='' as $$
declare a public.aid_cash_allocations;target public.aid_recipients;used numeric;received numeric;available bigint;take bigint;remaining bigint:=p_amount;replays bigint;replay_amount numeric;valid boolean;begin
 if not public.aid_is_member() or not public.aid_delivery_team_allowed(p_team) then raise exception 'AID_FORBIDDEN' using errcode='42501';end if;
 perform public.aid_require_period('zakat',p_period,true);
 if p_amount is null or p_amount not between 1 and 1000000000000 or p_notes is null or length(p_notes)>2000 or p_request is null then raise exception 'Isi nominal rupiah bulat positif dan data penyerahan yang valid';end if;
 perform pg_advisory_xact_lock(hashtextextended('aid-cash-request:'||p_request::text,0));
 select count(*),coalesce(sum(d.amount),0),bool_and(d.created_by=auth.uid() and d.period_id=p_period and alloc.team_id=p_team and d.recipient_id=p_recipient and d.notes=p_notes and (p_allocation is null or alloc.id=p_allocation))
 into replays,replay_amount,valid from public.aid_cash_deliveries d join public.aid_cash_allocations alloc on alloc.id=d.allocation_id where d.request_id=p_request;
 if replays>0 then if valid and replay_amount=p_amount then return p_request;end if;raise exception 'Konfirmasi sudah digunakan untuk penyerahan lain';end if;
 select * into target from public.aid_recipients where id=p_recipient and period_id=p_period and program='zakat' and active for update;
 if not found then raise exception 'Penerima berbeda periode atau tidak aktif';end if;
 select coalesce(sum(amount),0) into received from public.aid_cash_deliveries where recipient_id=p_recipient;
 if target.planned_amount is not null and received+p_amount>target.planned_amount then raise exception 'Nominal melebihi sisa rencana penerima';end if;
 for a in select * from public.aid_cash_allocations where period_id=p_period and team_id=p_team and (p_allocation is null or id=p_allocation) order by id for update loop
  if not a.closed then
   select coalesce(sum(amount),0) into used from public.aid_cash_deliveries where allocation_id=a.id;
   available:=a.amount-a.returned_amount-used;
   if available>0 then
    take:=least(available,remaining);
    insert into public.aid_cash_deliveries(period_id,allocation_id,recipient_id,amount,notes,request_id,created_by) values(p_period,a.id,p_recipient,take,p_notes,p_request,auth.uid());
    remaining:=remaining-take;
   end if;
  end if;
  exit when remaining=0;
 end loop;
 if remaining>0 then raise exception 'Sisa dana tim tidak mencukupi atau alokasi sudah ditutup';end if;
 return p_request;
end $$;
create or replace function public.aid_cash_deliver(p_period uuid,p_allocation uuid,p_recipient uuid,p_amount bigint,p_notes text,p_request uuid) returns uuid language plpgsql security definer set search_path='' as $$declare team uuid;begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501';end if;
 select team_id into team from public.aid_cash_allocations where id=p_allocation and period_id=p_period;
 if not found then raise exception 'Alokasi berbeda periode';end if;
 return public.aid_cash_confirm(p_period,team,p_recipient,p_amount,p_notes,p_request,p_allocation);
end $$;
create or replace function public.aid_cash_record_team_delivery(p_period uuid,p_team uuid,p_recipient uuid,p_amount bigint,p_notes text,p_request uuid) returns uuid language plpgsql security definer set search_path='' as $$begin
 return public.aid_cash_confirm(p_period,p_team,p_recipient,p_amount,p_notes,p_request,null);
end $$;
create or replace function public.aid_cash_close_allocation(p_period uuid,p_allocation uuid) returns void language plpgsql security definer set search_path='' as $$declare a public.aid_cash_allocations;used numeric;begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501';end if;
 perform public.aid_require_period('zakat',p_period,true);
 select * into a from public.aid_cash_allocations where id=p_allocation and period_id=p_period for update;
 if not found or a.closed then raise exception 'Alokasi tidak ditemukan atau sudah ditutup';end if;
 select coalesce(sum(amount),0) into used from public.aid_cash_deliveries where allocation_id=a.id;
 update public.aid_cash_allocations set closed=true,returned_amount=a.amount-used where id=a.id;
end $$;

create or replace function public.aid_cash_public_summary(p_period uuid default null) returns jsonb language plpgsql stable security definer set search_path='' as $$declare pid uuid;begin
 pid:=public.aid_require_period('zakat',p_period,false);
 return (with r as(select * from public.aid_cash_receipts where period_id=pid),a as(select * from public.aid_cash_allocations where period_id=pid),d as(select * from public.aid_cash_deliveries where period_id=pid)
 select jsonb_build_object('received',coalesce((select sum(amount) from r),0),'available',coalesce((select sum(amount) from r),0)-coalesce((select sum(amount-returned_amount) from a),0),
 'inTransit',coalesce((select sum(amount-returned_amount) from a),0)-coalesce((select sum(amount) from d),0),'delivered',coalesce((select sum(amount) from d),0),'recipients',(select count(distinct recipient_id) from d)));
end $$;
create or replace function public.aid_cash_delivery_workspace(p_period uuid default null) returns jsonb language plpgsql stable security definer set search_path='' as $$declare pid uuid;metadata jsonb;teams jsonb;recipients jsonb;history jsonb;begin
 if not public.aid_is_member() then raise exception 'AID_FORBIDDEN' using errcode='42501';end if;
 pid:=public.aid_require_period('zakat',p_period,false);select to_jsonb(p) into metadata from public.aid_periods p where id=pid;
 if not (metadata->>'active')::boolean and not public.cms_is_admin() then raise exception 'AID_PERIOD_ARCHIVED';end if;
 with a as(select team_id,sum(amount-returned_amount) amount from public.aid_cash_allocations where period_id=pid group by team_id),
 d as(select a.team_id,sum(d.amount) amount from public.aid_cash_deliveries d join public.aid_cash_allocations a on a.id=d.allocation_id where d.period_id=pid group by a.team_id)
 select coalesce(jsonb_agg(jsonb_build_object('id',t.id,'name',t.name,'carried',coalesce(a.amount,0),'delivered',coalesce(d.amount,0),'remaining',coalesce(a.amount,0)-coalesce(d.amount,0)) order by t.name),'[]'::jsonb)
 into teams from public.aid_teams t left join a on a.team_id=t.id left join d on d.team_id=t.id where public.aid_delivery_team_allowed(t.id);
 if jsonb_array_length(teams)=0 then return jsonb_build_object('period',metadata,'teams',teams,'recipients','[]'::jsonb,'history','[]'::jsonb);end if;
 with received as(select recipient_id,sum(amount) amount from public.aid_cash_deliveries where period_id=pid group by recipient_id)
 select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'name',r.name,'address',r.address,'planned_bags',r.planned_amount,'received',coalesce(d.amount,0)) order by r.name),'[]'::jsonb)
 into recipients from public.aid_recipients r left join received d on d.recipient_id=r.id where r.period_id=pid and r.program='zakat' and r.active;
 select coalesce(jsonb_agg(to_jsonb(h) order by h.created_at desc),'[]'::jsonb) into history from(
  select d.request_id id,a.team_id,t.name team,r.name recipient,r.address,sum(d.amount) quantity,max(d.notes) notes,min(d.created_at) created_at
  from public.aid_cash_deliveries d join public.aid_cash_allocations a on a.id=d.allocation_id join public.aid_teams t on t.id=a.team_id join public.aid_recipients r on r.id=d.recipient_id
  where d.period_id=pid and public.aid_delivery_team_allowed(a.team_id) group by d.request_id,a.team_id,t.name,r.name,r.address order by min(d.created_at) desc limit 30
 )h;
 return jsonb_build_object('period',metadata,'teams',teams,'recipients',recipients,'history',history);
end $$;
do $$declare f record;begin
 for f in select p.oid::regprocedure signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'aid_cash_%' loop
  execute format('revoke all on function %s from public,anon,authenticated',f.signature);
  if f.signature::text not like '%aid_cash_confirm(%' and f.signature::text not like '%aid_cash_guard(%' then execute format('grant execute on function %s to authenticated',f.signature);end if;
 end loop;
end $$;
revoke all on function public.aid_reject_mal_bags() from public,anon,authenticated;
grant execute on function public.aid_cash_ready(),public.aid_cash_public_summary(uuid) to anon,authenticated,service_role;


create or replace function public.aid_copy_period_recipients(p_source uuid,p_target uuid) returns jsonb language plpgsql security definer set search_path='' as $$ declare prog text; total integer:=0; skipped integer:=0; src public.aid_recipients; begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 if p_source=p_target then raise exception 'Pilih periode sumber yang berbeda'; end if;
 select program into prog from public.aid_periods where id=p_target;
 perform public.aid_require_period(prog,p_target,true);
 if not exists(select 1 from public.aid_periods where id=p_source and program=prog) then raise exception 'Periode sumber berbeda program'; end if;
 perform pg_advisory_xact_lock(hashtextextended('aid-period-import:'||p_target::text,0));
 for src in select * from public.aid_recipients where period_id=p_source and active order by id loop
  if exists(select 1 from public.aid_recipients r where r.period_id=p_target and lower(btrim(regexp_replace(r.name,'[[:space:]]+',' ','g')))=lower(btrim(regexp_replace(src.name,'[[:space:]]+',' ','g'))) and lower(btrim(regexp_replace(r.address,'[[:space:]]+',' ','g')))=lower(btrim(regexp_replace(src.address,'[[:space:]]+',' ','g')))) then skipped:=skipped+1;
  else insert into public.aid_recipients(program,period_id,name,address,asnaf,notes,planned_bags,planned_amount) values(prog,p_target,src.name,src.address,src.asnaf,src.notes,src.planned_bags,src.planned_amount);total:=total+1;end if;
 end loop;
 return jsonb_build_object('inserted',total,'skipped',skipped);
end $$;

create or replace function public.aid_period_deliver(p_allocation uuid,p_recipient uuid,p_quantity integer,p_notes text,p_period uuid) returns uuid language plpgsql security definer set search_path='' as $$ declare prog text; target public.aid_recipients; received bigint; begin
 if not public.cms_is_admin() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 select program into prog from public.aid_periods where id=p_period;
 perform public.aid_require_period(prog,p_period,true);
 if not exists(select 1 from public.aid_allocations where id=p_allocation and period_id=p_period) then raise exception 'Alokasi berbeda periode'; end if;
 select * into target from public.aid_recipients where id=p_recipient and period_id=p_period and active for update;
 if not found then raise exception 'Penerima berbeda periode atau tidak aktif'; end if;
 select coalesce(sum(d.quantity),0) into received from public.aid_deliveries d join public.aid_allocations a on a.id=d.allocation_id join public.aid_receipts r on r.id=a.receipt_id where d.recipient_id=p_recipient and (prog<>'zakat' or r.kind='fitrah');
 if target.planned_bags is not null and received+p_quantity>target.planned_bags then raise exception 'Jumlah melebihi sisa rencana kantong penerima'; end if;
 return public.aid_deliver(p_allocation,p_recipient,p_quantity,p_notes);
end $$;

create or replace function public.aid_period_delivery_workspace(p_program text,p_period uuid default null) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare v_period uuid; metadata jsonb; teams jsonb; recipients jsonb; history jsonb; begin
 if not public.aid_is_member() then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 if p_program is null or p_program not in ('zakat','qurban') then raise exception 'Program tidak valid'; end if;
 v_period:=public.aid_require_period(p_program,p_period,false);
 select to_jsonb(p) into metadata from public.aid_periods p where p.id=v_period;
 if not (metadata->>'active')::boolean and not public.cms_is_admin() then raise exception 'AID_PERIOD_ARCHIVED: Pilih periode aktif'; end if;
 with allocations as (select a.* from public.aid_allocations a join public.aid_receipts r on r.id=a.receipt_id where r.program=p_program and r.period_id=v_period and (p_program<>'zakat' or r.kind='fitrah')),
 delivered as (select a.team_id,sum(d.quantity) quantity from public.aid_deliveries d join allocations a on a.id=d.allocation_id group by a.team_id),
 totals as (select team_id,sum(quantity-returned_quantity) quantity from allocations group by team_id)
 select coalesce(jsonb_agg(jsonb_build_object('id',t.id,'name',t.name,'carried',coalesce(a.quantity,0),'delivered',coalesce(d.quantity,0),'remaining',coalesce(a.quantity,0)-coalesce(d.quantity,0)) order by t.name),'[]'::jsonb)
 into teams from public.aid_teams t left join totals a on a.team_id=t.id left join delivered d on d.team_id=t.id where public.aid_delivery_team_allowed(t.id);
 -- No donors, animal receipts, house photos, recipient profiles or asnaf are exposed.
 if jsonb_array_length(teams)=0 then return jsonb_build_object('period',metadata,'teams',teams,'recipients','[]'::jsonb,'history','[]'::jsonb); end if;
 with received as (select d.recipient_id,sum(d.quantity) quantity from public.aid_deliveries d join public.aid_allocations a on a.id=d.allocation_id join public.aid_receipts s on s.id=a.receipt_id where s.program=p_program and s.period_id=v_period and (p_program<>'zakat' or s.kind='fitrah') group by d.recipient_id)
 select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'name',r.name,'address',r.address,'planned_bags',r.planned_bags,'received',coalesce(d.quantity,0)) order by r.name),'[]'::jsonb)
 into recipients from public.aid_recipients r left join received d on d.recipient_id=r.id where r.program=p_program and r.period_id=v_period and r.active;
 select coalesce(jsonb_agg(row_to_json(h) order by h.created_at desc),'[]'::jsonb) into history from (
  select coalesce(d.group_id,d.id) id,a.team_id,t.name team,r.name recipient,r.address,sum(d.quantity) quantity,min(d.created_at) created_at,max(d.notes) notes
  from public.aid_deliveries d join public.aid_allocations a on a.id=d.allocation_id join public.aid_receipts s on s.id=a.receipt_id join public.aid_teams t on t.id=a.team_id join public.aid_recipients r on r.id=d.recipient_id
  where s.program=p_program and s.period_id=v_period and (p_program<>'zakat' or s.kind='fitrah') and public.aid_delivery_team_allowed(a.team_id)
  group by coalesce(d.group_id,d.id),a.team_id,t.name,r.name,r.address order by min(d.created_at) desc limit 30
 ) h;
 return jsonb_build_object('period',metadata,'teams',teams,'recipients',recipients,'history',history);
end $$;

create or replace function public.aid_period_record_team_delivery(p_program text,p_team uuid,p_recipient uuid,p_quantity integer,p_notes text,p_request uuid,p_period uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare v_period uuid; a public.aid_allocations; target public.aid_recipients; used bigint; received bigint; available bigint; take integer; remaining integer:=p_quantity; replay_count bigint; replay_quantity bigint; replay_valid boolean;
begin
 if not public.aid_is_member() or not public.aid_delivery_team_allowed(p_team) then raise exception 'AID_FORBIDDEN' using errcode='42501'; end if;
 if p_program is null or p_program not in ('zakat','qurban') or p_request is null or p_quantity is null or p_quantity not between 1 and 1000000 or p_notes is null or length(p_notes)>2000 then raise exception 'Data pengantaran tidak valid'; end if;
 v_period:=public.aid_require_period(p_program,p_period,true);
 -- A retry of the same confirmation must not subtract the bags twice.
 perform pg_advisory_xact_lock(hashtextextended('aid-delivery:'||p_request::text,0));
 select count(*),coalesce(sum(d.quantity),0),bool_and(d.created_by=auth.uid() and alloc.team_id=p_team and s.program=p_program and s.period_id=v_period and (p_program<>'zakat' or s.kind='fitrah') and d.recipient_id=p_recipient and d.notes=p_notes)
 into replay_count,replay_quantity,replay_valid from public.aid_deliveries d join public.aid_allocations alloc on alloc.id=d.allocation_id join public.aid_receipts s on s.id=alloc.receipt_id where d.group_id=p_request;
 if replay_count>0 then
  if replay_valid and replay_quantity=p_quantity then return p_request; end if;
  raise exception 'Konfirmasi ini sudah digunakan untuk penyerahan lain';
 end if;
 select * into target from public.aid_recipients where id=p_recipient and active and program=p_program and period_id=v_period for update;
 if not found then raise exception 'Penerima tidak aktif atau berbeda program'; end if;
 select coalesce(sum(d.quantity),0) into received from public.aid_deliveries d join public.aid_allocations alloc on alloc.id=d.allocation_id join public.aid_receipts s on s.id=alloc.receipt_id where d.recipient_id=p_recipient and (p_program<>'zakat' or s.kind='fitrah');
 if target.planned_bags is not null and received+p_quantity>target.planned_bags then raise exception 'Jumlah melebihi sisa rencana kantong penerima'; end if;
 -- Consume existing allocations only. Members cannot allocate or edit stock.
 for a in select alloc.* from public.aid_allocations alloc join public.aid_receipts s on s.id=alloc.receipt_id
  where alloc.team_id=p_team and s.program=p_program and s.period_id=v_period and (p_program<>'zakat' or s.kind='fitrah') order by alloc.id for update of alloc loop
  if not a.closed then
   select coalesce(sum(d.quantity),0) into used from public.aid_deliveries d where d.allocation_id=a.id;
   available:=a.quantity-a.returned_quantity-used;
   if available>0 then
    take:=least(available,remaining)::integer;
    insert into public.aid_deliveries(allocation_id,recipient_id,quantity,notes,group_id,created_by) values(a.id,p_recipient,take,p_notes,p_request,auth.uid());
    remaining:=remaining-take;
   end if;
  end if;
  exit when remaining=0;
 end loop;
 if remaining>0 then raise exception 'Sisa kantong tim tidak mencukupi atau alokasi sudah ditutup'; end if;
 return p_request;
end $$;

create or replace function public.aid_period_public_summary(p_program text,p_period uuid default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$ declare v_period uuid; begin
 v_period:=public.aid_require_period(p_program,p_period,false);
 return (
 with receipts as (select * from public.aid_receipts where program=p_program and period_id=v_period and (p_program<>'zakat' or kind='fitrah')),
 allocations as (select a.* from public.aid_allocations a join receipts r on r.id=a.receipt_id),
 deliveries as (select d.* from public.aid_deliveries d join allocations a on a.id=d.allocation_id)
 select jsonb_build_object('period',(select to_jsonb(p) from public.aid_periods p where p.id=v_period),'prepared',coalesce((select sum(prepared_bags) from receipts),0),
 'available',coalesce((select sum(prepared_bags) from receipts),0)-coalesce((select sum(quantity-returned_quantity) from allocations),0),
 'inTransit',coalesce((select sum(quantity-returned_quantity) from allocations),0)-coalesce((select sum(quantity) from deliveries),0),
 'delivered',coalesce((select sum(quantity) from deliveries),0),'recipients',(select count(distinct recipient_id) from deliveries),
 'cows',coalesce((select sum(animal_count) from receipts where kind='sapi'),0), 'goats',coalesce((select sum(animal_count) from receipts where kind='kambing'),0))
 );
end $$;

notify pgrst,'reload schema';
commit;
