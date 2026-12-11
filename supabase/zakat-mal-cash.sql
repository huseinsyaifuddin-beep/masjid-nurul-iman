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
