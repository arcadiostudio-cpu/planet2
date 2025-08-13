-- Script para debugar e verificar as configurações de RLS

-- 1. Verifica se RLS está habilitado para a tabela activities
SELECT 
    schemaname,
    tablename,
    rowsecurity,
    forcerowsecurity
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
WHERE tablename = 'activities';

-- 3. Verifica se a função helper existe e funciona
SELECT private.get_user_is_admin('admin_user_1') as admin_check;

-- 4. Testa a configuração do user_id atual
SELECT current_setting('app.user_id', TRUE) as current_user_id;

-- 5. Verifica se existem usuários admin
SELECT id, name, is_admin FROM users WHERE is_admin = TRUE;
