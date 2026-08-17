begin;

drop policy if exists "admins read admin users" on public.admin_users;
drop policy if exists "admins manage availability" on public.availability_rules;
drop policy if exists "admins manage blocked slots" on public.blocked_slots;
drop policy if exists "admins read appointments" on public.appointments;
drop policy if exists "admins update appointments" on public.appointments;
drop policy if exists "admins read contacts" on public.contacts;
drop policy if exists "admins update contacts" on public.contacts;
drop policy if exists "admins read audit logs" on public.audit_logs;

revoke all on public.admin_users from authenticated, service_role;
revoke all on public.audit_logs from authenticated, service_role;

drop function if exists public.is_admin();
drop table if exists public.audit_logs;
drop table if exists public.admin_users;

commit;
