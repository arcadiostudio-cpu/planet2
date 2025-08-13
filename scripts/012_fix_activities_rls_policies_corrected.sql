-- Corrige as políticas RLS para permitir que administradores criem atividades
-- Remove políticas existentes que podem estar causando conflito

-- Remove TODAS as políticas existentes para atividades (incluindo as que podem ter nomes diferentes)
DO $$
DECLARE
    policy_record RECORD;
BEGIN
    -- Remove todas as políticas da tabela activities
    FOR policy_record IN 
        SELECT policyname FROM pg_policies WHERE tablename = 'activities'
    LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || policy_record.policyname || '" ON activities';
        RAISE NOTICE 'Removida política: %', policy_record.policyname;
    END LOOP;
END $$;

-- Aguarda um momento para garantir que as políticas foram removidas
SELECT pg_sleep(1);

-- Cria novas políticas com nomes únicos

-- 1. Política para INSERIR (CREATE) atividades - apenas admins
CREATE POLICY "admin_can_create_activities_v2" ON activities FOR INSERT WITH CHECK (
  private.get_user_is_admin(current_setting('app.user_id', TRUE)::text) = TRUE
);

-- 2. Política para VISUALIZAR (SELECT) atividades - todos podem ver
CREATE POLICY "all_users_can_view_activities_v2" ON activities FOR SELECT USING (
  TRUE
);

-- 3. Política para ATUALIZAR (UPDATE) atividades
-- Admins podem atualizar qualquer atividade
CREATE POLICY "admin_can_update_all_activities_v2" ON activities FOR UPDATE USING (
  private.get_user_is_admin(current_setting('app.user_id', TRUE)::text) = TRUE
);

-- Usuários atribuídos podem atualizar apenas suas atividades (status, etc.)
CREATE POLICY "assigned_users_can_update_activities_v2" ON activities FOR UPDATE USING (
  current_setting('app.user_id', TRUE)::text = ANY(assigned_to)
);

-- 4. Política para DELETAR (DELETE) atividades - apenas admins
CREATE POLICY "admin_can_delete_activities_v2" ON activities FOR DELETE USING (
  private.get_user_is_admin(current_setting('app.user_id', TRUE)::text) = TRUE
);

-- Verifica se as políticas foram criadas corretamente
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd
FROM pg_policies 
WHERE tablename = 'activities' 
ORDER BY policyname;

-- Mostra resultado
SELECT 'Políticas RLS atualizadas com sucesso!' as status;
