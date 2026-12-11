-- Run in the SQL Editor of the same Supabase project as .env.local.
-- Restores the server privileges used to list, create and activate admin members.
-- Does not change accounts, data, anonymous access or Row Level Security.
grant select, insert, update on table public.cms_admins to service_role;
