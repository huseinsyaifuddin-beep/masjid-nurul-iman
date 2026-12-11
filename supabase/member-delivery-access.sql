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
