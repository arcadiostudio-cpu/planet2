-- Corrige as políticas RLS para permitir que administradores criem atividades
-- Remove políticas existentes que podem estar causando conflito

-- Remove políticas existentes para atividades
DROP POLICY IF EXISTS "Admins can manage all activities" ON activities;
DROP POLICY IF EXISTS "Assigned users can update their activities" ON activities;
DROP POLICY IF EXISTS "All users can view activities" ON activities;

-- Cria novas políticas mais específicas e funcionais

-- 1. Política para INSERIR (CREATE) atividades - apenas admins
CREATE POLICY "Admins can create activities" ON activities FOR INSERT WITH CHECK (
  private.get_user_is_admin(current_setting('app.user_id', TRUE)::text) = TRUE
);

-- 2. Política para VISUALIZAR (SELECT) atividades - todos podem ver
CREATE POLICY "All users can view activities" ON activities FOR SELECT USING (
  TRUE
);

-- 3. Política para ATUALIZAR (UPDATE) atividades
-- Admins podem atualizar qualquer atividade
CREATE POLICY "Admins can update all activities" ON activities FOR UPDATE USING (
  private.get_user_is_admin(current_setting('app.user_id', TRUE)::text) = TRUE
);

-- Usuários atribuídos podem atualizar apenas suas atividades (status, etc.)
CREATE POLICY "Assigned users can update their activities" ON activities FOR UPDATE USING (
  current_setting('app.user_id', TRUE)::text = ANY(assigned_to)
);

-- 4. Política para DELETAR (DELETE) atividades - apenas admins
CREATE POLICY "Admins can delete activities" ON activities FOR DELETE USING (
  private.get_user_is_admin(current_setting('app.user_id', TRUE)::text) = TRUE
);

-- Verifica se as políticas foram criadas corretamente
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'activities' 
ORDER BY policyname;
