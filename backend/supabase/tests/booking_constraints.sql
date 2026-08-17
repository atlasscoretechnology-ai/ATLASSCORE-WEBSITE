begin;

select plan(5);
select has_table('public', 'appointments', 'appointments table exists');
select has_table('public', 'admin_users', 'admin_users table exists');
select has_function('public', 'get_available_slots', array['date', 'date'], 'availability function exists');
select has_function('public', 'book_appointment', array['text', 'text', 'text', 'text', 'text', 'timestamp with time zone'], 'atomic booking function exists');
select has_index('public', 'appointments', 'appointments_one_active_booking_per_slot', 'active slot uniqueness is enforced');
select * from finish();

rollback;
