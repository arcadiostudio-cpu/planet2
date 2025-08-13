-- Remove todas as políticas e recria de forma mais simples

-- Remove todas as políticas existentes
DROP POLICY IF EXISTS "admin_can_create_activities_v2" ON activities;
DROP POLICY IF EXISTS "all_users_can_view_activities_v2" ON activities;
DROP POLICY IF EXISTS "admin_can_update_all_activities_v2" ON activities;
DROP POLICY IF EXISTS "assigned_users_can_update_activities_v2" ON activities;
DROP POLICY IF EXISTS "admin_can_delete_activities_v2" ON activities;

-- Desabilita RLS temporariamente para testar
ALTER TABLE activities DISABLE ROW LEVEL SECURITY;

-- Reabilita RLS
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

-- Cria políticas mais simples e diretas

-- 1. Permite que admins façam tudo
CREATE POLICY "admin_full_access" ON activities FOR ALL USING (
  EXISTS (
    SELECT 1 FROM users 
    WHERE users.id = current_setting('app.user_id', TRUE)::text 
    AND users.is_admin = TRUE
  )
) WITH CHECK (
  EXISTS (
    SELECT 1 FROM users 
    WHERE users.id = current_setting('app.user_id', TRUE)::text 
    AND users.is_admin = TRUE
  )
);

-- 2. Permite que todos vejam atividades
CREATE POLICY "everyone_can_view" ON activities FOR SELECT USING (TRUE);

-- 3. Permite que usuários atribuídos atualizem suas atividades
CREATE POLICY "assigned_can_update" ON activities FOR UPDATE USING (
  current_setting('app.user_id', TRUE)::text = ANY(assigned_to)
);

-- Verifica as novas políticas
SELECT 
    policyname,
    cmd,
    permissive
FROM pg_policies 
WHERE tablename = 'activities'
ORDER BY policyname;

SELECT 'Políticas recriadas com sucesso!' as status;
