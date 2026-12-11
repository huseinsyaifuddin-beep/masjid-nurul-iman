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
