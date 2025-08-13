-- Corrige o problema de geração de IDs e simplifica as políticas

-- Remove TODAS as políticas existentes
DO $$
DECLARE
    policy_record RECORD;
BEGIN
    FOR policy_record IN 
        SELECT policyname FROM pg_policies WHERE tablename = 'activities'
    LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || policy_record.policyname || '" ON activities';
        RAISE NOTICE 'Removida política: %', policy_record.policyname;
    END LOOP;
END $$;

-- Cria UMA política simples que permite tudo para admins
CREATE POLICY "admin_all_access_simple" ON activities FOR ALL 
USING (
    EXISTS (
        SELECT 1 FROM users 
        WHERE users.id = current_setting('app.user_id', TRUE)::text 
        AND users.is_admin = TRUE
    )
) 
WITH CHECK (
    EXISTS (
        SELECT 1 FROM users 
        WHERE users.id = current_setting('app.user_id', TRUE)::text 
        AND users.is_admin = TRUE
    )
);

-- Cria política para visualização geral
CREATE POLICY "view_all_activities" ON activities FOR SELECT USING (TRUE);

-- Cria política para usuários atualizarem suas atividades
CREATE POLICY "update_assigned_activities" ON activities FOR UPDATE 
USING (current_setting('app.user_id', TRUE)::text = ANY(assigned_to));

-- Remove atividades de teste se existirem
DELETE FROM activities WHERE title LIKE '%Teste%' OR title LIKE '%test%';

SELECT 'Políticas simplificadas criadas!' as status;
