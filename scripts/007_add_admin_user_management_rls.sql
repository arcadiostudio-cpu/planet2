-- Adiciona políticas RLS para permitir que administradores criem e excluam usuários
-- Reutiliza a função auxiliar private.get_user_is_admin

-- Drop existing policies that might conflict or be redundant for admin management
DROP POLICY IF EXISTS "Admins can create users" ON users;
DROP POLICY IF EXISTS "Admins can delete users" ON users;

-- Policy for Admins to INSERT (create) new users
CREATE POLICY "Admins can create users" ON users FOR INSERT WITH CHECK (
  private.get_user_is_admin(current_setting('app.user_id', TRUE)::text) = TRUE
);

-- Policy for Admins to DELETE users
CREATE POLICY "Admins can delete users" ON users FOR DELETE USING (
  private.get_user_is_admin(current_setting('app.user_id', TRUE)::text) = TRUE
);

-- Reafirmando as políticas existentes para clareza, embora as anteriores já as cubram
-- Admins can view all users
DROP POLICY IF EXISTS "Admins can view all users" ON users;
CREATE POLICY "Admins can view all users" ON users FOR SELECT USING (
  private.get_user_is_admin(current_setting('app.user_id', TRUE)::text) = TRUE
);

-- Admins can update any user
DROP POLICY IF EXISTS "Admins can update any user" ON users;
CREATE POLICY "Admins can update any user" ON users FOR UPDATE USING (
  private.get_user_is_admin(current_setting('app.user_id', TRUE)::text) = TRUE
);

-- Allow public to view basic user info for the login screen (remains unchanged)
DROP POLICY IF EXISTS "Allow public to view basic user info" ON users;
CREATE POLICY "Allow public to view basic user info" ON users FOR SELECT USING (TRUE);

-- Policies for 'activities' and 'user_notes' remain unchanged and are not included here.
