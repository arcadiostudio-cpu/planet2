-- Script para debugar e verificar as configurações de RLS (versão corrigida)

-- 1. Verifica se RLS está habilitado para a tabela activities
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables 
WHERE tablename = 'activities';

-- 2. Lista todas as políticas da tabela activities
SELECT 
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'activities'
ORDER BY policyname;

-- 3. Verifica se a função helper existe e funciona
SELECT private.get_user_is_admin('admin_user_1') as admin_check_result;

-- 4. Testa a configuração do user_id atual
SELECT current_setting('app.user_id', TRUE) as current_user_id_setting;

-- 5. Verifica se existem usuários admin
SELECT id, name, is_admin FROM users WHERE is_admin = TRUE;

-- 6. Conta quantas políticas existem para activities
SELECT COUNT(*) as total_policies_for_activities 
FROM pg_policies 
WHERE tablename = 'activities';

-- 7. Verifica o status do RLS
SELECT 
    'activities' as table_name,
    CASE 
        WHEN rowsecurity THEN 'RLS HABILITADO' 
        ELSE 'RLS DESABILITADO' 
    END as rls_status
FROM pg_tables 
WHERE tablename = 'activities';
