-- Run after setup-all.sql and after creating your confirmed owner account in
-- Authentication -> Users. Change ONLY the email below to your own account.
-- This does not create an Auth account, send an email, or set any password.
do $$
declare
  owner_email text := 'huseinsyaifuddin@gmail.com';
  owner_id uuid;
begin
  if position('@' in owner_email) = 0 then
    raise exception 'huseinsyaifuddin@gmail.com';
  end if;
  select id into owner_id from auth.users where lower(email) = lower(trim(owner_email));
  if owner_id is null then
    raise exception 'Akun belum ditemukan. Buat akun pemilik terlebih dahulu di Authentication -> Users.';
  end if;
  insert into public.cms_admins(user_id, role, active, display_name, email)
  values(owner_id, 'super_admin', true, 'Pemilik Masjid Nurul Iman', lower(trim(owner_email)))
  on conflict(user_id) do update set role='super_admin', active=true, email=excluded.email;
end;
$$;
