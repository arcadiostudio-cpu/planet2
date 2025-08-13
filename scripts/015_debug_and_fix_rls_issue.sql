-- Debug completo do problema de RLS

-- 1. Verifica o status atual das políticas
SELECT 'POLÍTICAS ATUAIS:' as info;
SELECT 
    policyname,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'activities'
ORDER BY policyname;

-- 2. Testa se a função helper está funcionando
SELECT 'TESTE DA FUNÇÃO HELPER:' as info;
SELECT private.get_user_is_admin('admin_user_1') as admin_check;

-- 3. Verifica se o usuário admin existe
SELECT 'USUÁRIOS ADMIN:' as info;
SELECT id, name, is_admin FROM users WHERE is_admin = TRUE;

-- 4. Testa definir user_id manualmente
SELECT 'DEFININDO USER_ID:' as info;
SELECT set_user_id('admin_user_1');

-- 5. Verifica se foi definido
SELECT 'USER_ID ATUAL:' as info;
SELECT current_setting('app.user_id', TRUE) as current_user;

-- 6. Testa a política manualmente
SELECT 'TESTE MANUAL DA POLÍTICA:' as info;
SELECT private.get_user_is_admin(current_setting('app.user_id', TRUE)::text) as should_allow_insert;
