-- ============================================================
-- Shree Shakti — Set Admin Role
-- Run in Supabase SQL Editor → replace YOUR_EMAIL below
-- ============================================================

-- Step 1: Sync all auth users into public.users (safe to run multiple times)
INSERT INTO public.users (id, name, email, role, avatar, created_at)
SELECT
  au.id,
  COALESCE(
    au.raw_user_meta_data->>'full_name',
    au.raw_user_meta_data->>'name',
    split_part(au.email, '@', 1)
  ) AS name,
  au.email,
  'customer' AS role,
  au.raw_user_meta_data->>'avatar_url' AS avatar,
  au.created_at
FROM auth.users au
ON CONFLICT (id) DO UPDATE
  SET name  = EXCLUDED.name,
      email = EXCLUDED.email;

-- Step 2: Make yourself admin (replace with your actual email)
UPDATE public.users
SET role = 'admin'
WHERE email = 'YOUR_EMAIL_HERE';

-- Step 3: Fix RLS — allow backend (service role) to read ALL users
DROP POLICY IF EXISTS "users_service_select" ON users;
CREATE POLICY "users_service_select" ON users
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "users_service_upsert" ON users;
CREATE POLICY "users_service_upsert" ON users
  FOR ALL USING (true) WITH CHECK (true);

-- Step 4: Ensure trigger creates user rows on new signups
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, name, email, avatar, role)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email,
    new.raw_user_meta_data->>'avatar_url',
    'customer'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Verify
SELECT id, name, email, role FROM public.users ORDER BY created_at DESC;
