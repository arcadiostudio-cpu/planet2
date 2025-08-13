-- Create a private schema to store security definer functions
CREATE SCHEMA IF NOT EXISTS private;

-- Helper function to check if a user is an admin, bypassing RLS
-- SET search_path = '' is crucial here to prevent the function from inheriting the caller's search path,
-- which could lead to RLS being applied to the 'users' table within the function itself.
CREATE OR REPLACE FUNCTION private.get_user_is_admin(user_id TEXT)
RETURNS BOOLEAN
SET search_path = ''
AS $$
  SELECT is_admin FROM public.users WHERE id = user_id;
$$ LANGUAGE sql SECURITY DEFINER;

-- Recreate policies for 'users' using the helper function
-- Drop existing policies first to avoid conflicts
DROP POLICY IF EXISTS "Admins can view all users" ON users;
DROP POLICY IF EXISTS "Admins can update any user" ON users;
DROP POLICY IF EXISTS "Users can view themselves" ON users;
-- NEW: Policy to allow public (anon) role to view basic user info for the login screen
CREATE POLICY "Allow public to view basic user info" ON users FOR SELECT USING (TRUE);

-- Admins can view all users (more specific than the public one, but RLS combines policies with OR)
CREATE POLICY "Admins can view all users" ON users FOR SELECT USING (
  private.get_user_is_admin(current_setting('app.user_id', TRUE)::text) = TRUE
);
-- Admins can update any user
CREATE POLICY "Admins can update any user" ON users FOR UPDATE USING (
  private.get_user_is_admin(current_setting('app.user_id', TRUE)::text) = TRUE
);
-- Users can view themselves (redundant if "Allow public to view basic user info" is TRUE, but good for clarity)
CREATE POLICY "Users can view themselves" ON users FOR SELECT USING (
  id = current_setting('app.user_id', TRUE)::text
);

-- Recreate policies for 'activities' using the helper function
-- Drop existing policies first to avoid conflicts
DROP POLICY IF EXISTS "Admins can manage all activities" ON activities;
DROP POLICY IF EXISTS "Assigned users can update their activities" ON activities;
DROP POLICY IF EXISTS "All users can view activities" ON activities;

CREATE POLICY "Admins can manage all activities" ON activities FOR ALL USING (
  private.get_user_is_admin(current_setting('app.user_id', TRUE)::text) = TRUE
);
CREATE POLICY "Assigned users can update their activities" ON activities FOR UPDATE USING (
  current_setting('app.user_id', TRUE)::text = ANY(assigned_to)
);
CREATE POLICY "All users can view activities" ON activities FOR SELECT USING (
  TRUE
);
