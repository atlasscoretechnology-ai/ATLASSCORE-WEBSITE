begin;

insert into public.availability_rules
  (weekday, start_time, end_time, break_start, break_end, meeting_minutes, slot_interval_minutes, active)
select weekday, '09:00'::time, '18:30'::time, '12:00'::time, '13:00'::time, 30, 60, true
from generate_series(1, 7) weekday
on conflict (weekday, start_time, end_time)
do update set
  break_start = excluded.break_start,
  break_end = excluded.break_end,
  meeting_minutes = excluded.meeting_minutes,
  slot_interval_minutes = excluded.slot_interval_minutes,
  active = true;

commit;
