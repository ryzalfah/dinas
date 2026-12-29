UPDATE auth.users
SET raw_app_meta_data =
  COALESCE(raw_app_meta_data, '{}'::jsonb) || '{"role":"super_admin"}'::jsonb
WHERE lower(email) = lower('email@domain.com')
RETURNING id, email, raw_app_meta_data->>'role' AS role;