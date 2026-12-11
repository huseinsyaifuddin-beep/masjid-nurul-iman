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
