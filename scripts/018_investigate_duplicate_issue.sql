-- Investiga o problema de duplicação e conflitos

-- 1. Verifica se há atividades duplicadas
SELECT 'VERIFICANDO ATIVIDADES DUPLICADAS:' as info;
SELECT id, title, created_by, created_at 
FROM activities 
ORDER BY created_at DESC 
LIMIT 10;

-- 2. Verifica se há IDs duplicados
SELECT 'IDS DUPLICADOS:' as info;
SELECT id, COUNT(*) as count
FROM activities 
GROUP BY id 
HAVING COUNT(*) > 1;

-- 3. Verifica o user_id atual
SELECT 'USER_ID ATUAL:' as info;
SELECT current_setting('app.user_id', TRUE) as current_user;

-- 4. Lista todas as políticas ativas
SELECT 'POLÍTICAS ATIVAS:' as info;
SELECT policyname, cmd, permissive
FROM pg_policies 
WHERE tablename = 'activities'
ORDER BY policyname;

-- 5. Verifica se o admin ainda existe e está ativo
SELECT 'STATUS DO ADMIN:' as info;
SELECT id, name, is_admin 
FROM users 
WHERE id = current_setting('app.user_id', TRUE)::text;
