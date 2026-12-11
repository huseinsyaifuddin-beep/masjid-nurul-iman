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
