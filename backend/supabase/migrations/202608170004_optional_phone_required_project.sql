alter table public.appointments
  drop constraint if exists appointments_customer_phone_check,
  drop constraint if exists appointments_project_summary_check;

alter table public.appointments
  alter column customer_phone drop not null;

update public.appointments
set project_summary = 'Descripción no registrada (reserva anterior).'
where project_summary is null or btrim(project_summary) = '';

alter table public.appointments
  alter column project_summary set not null;

alter table public.appointments
  add constraint appointments_customer_phone_check
    check (customer_phone is null or char_length(customer_phone) between 7 and 32),
  add constraint appointments_project_summary_check
    check (char_length(btrim(project_summary)) between 10 and 2000);

create or replace function public.book_appointment(
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_customer_country text,
  p_project_summary text,
  p_starts_at timestamptz
)
returns public.appointments
language plpgsql
security definer
set search_path = ''
as $$
declare
  available_slot record;
  created public.appointments;
begin
  select * into available_slot
  from public.get_available_slots(
    (p_starts_at at time zone 'America/Santo_Domingo')::date,
    (p_starts_at at time zone 'America/Santo_Domingo')::date
  ) slot
  where slot.starts_at = p_starts_at;

  if not found then
    raise exception using errcode = 'P0001', message = 'SLOT_UNAVAILABLE';
  end if;

  insert into public.appointments (
    customer_name, customer_email, customer_phone, customer_country,
    project_summary, starts_at, ends_at
  ) values (
    trim(p_customer_name), lower(trim(p_customer_email)), nullif(trim(p_customer_phone), ''),
    trim(p_customer_country), trim(p_project_summary),
    available_slot.starts_at, available_slot.ends_at
  ) returning * into created;

  return created;
exception
  when unique_violation then
    raise exception using errcode = 'P0001', message = 'SLOT_UNAVAILABLE';
end;
$$;
