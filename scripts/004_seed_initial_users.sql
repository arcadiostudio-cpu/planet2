-- Seed initial users if the table is empty
INSERT INTO users (id, name, role, is_admin, password)
SELECT 'admin_user_1', 'Administrador', 'Admin', TRUE, 'admin123'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE id = 'admin_user_1');

INSERT INTO users (id, name, role, is_admin, password)
SELECT 'maycon_user_1', 'Maycon', 'CEO', FALSE, 'maycon123'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE id = 'maycon_user_1');

INSERT INTO users (id, name, role, is_admin, password)
SELECT 'regular_user_1', 'Usuário Comum', 'Atendimento', FALSE, 'user123'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE id = 'regular_user_1');

-- ATENÇÃO: Para um ambiente de produção, você DEVE usar hashing de senhas
-- em vez de armazená-las em texto simples. Esta é uma configuração para demonstração.
