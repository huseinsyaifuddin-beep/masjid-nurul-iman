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
