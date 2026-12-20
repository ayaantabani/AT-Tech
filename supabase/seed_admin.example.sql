-- Example: authorize the AT Tech admin account.
--
-- 1. Create the user in Supabase Auth first (Authentication -> Users -> Add user)
--    with the owner's real email and a strong password. Do not enable public sign-ups.
-- 2. Copy the new user's UUID from auth.users and replace the placeholder below.
-- 3. Run this in the Supabase SQL editor.
--
-- Never commit a real service-role key or password. The UUID and email are not secrets.

insert into public.admin_users (user_id, email, display_name)
values (
  '00000000-0000-0000-0000-000000000000',
  'ayaantabani606@gmail.com',
  'Ayaan Tabani'
)
on conflict (user_id) do update
  set email = excluded.email,
      display_name = excluded.display_name;
