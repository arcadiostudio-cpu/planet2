-- Testa inserção direta no banco para verificar se as políticas funcionam

-- Define o user_id como admin
SELECT set_user_id('admin_user_1');

-- Verifica se foi definido
SELECT current_setting('app.user_id', TRUE) as current_user;

-- Verifica se o usuário é admin
SELECT 
    id, 
    name, 
    is_admin,
    CASE 
        WHEN is_admin THEN 'DEVE PERMITIR INSERÇÃO'
        ELSE 'NÃO DEVE PERMITIR INSERÇÃO'
    END as permission_status
FROM users 
WHERE id = current_setting('app.user_id', TRUE)::text;

-- Tenta inserir uma atividade de teste
INSERT INTO activities (
    id,
    title,
    description,
    assigned_to,
    priority,
    due_date,
    objectives,
    category,
    frequency,
    is_recurring,
    completed,
    created_at,
    status,
    created_by
) VALUES (
    'test_activity_' || extract(epoch from now())::text,
    'Atividade de Teste RLS',
    'Teste para verificar se RLS está funcionando',
    ARRAY['regular_user_1'],
    'media',
    (now() + interval '1 day')::text,
    ARRAY['Testar RLS'],
    'Outros',
    1,
    false,
    false,
    now()::text,
    'pendente',
    current_setting('app.user_id', TRUE)::text
);

SELECT 'Inserção de teste realizada com sucesso!' as result;

-- Lista as atividades para confirmar
SELECT id, title, created_by FROM activities WHERE title LIKE '%Teste%';
