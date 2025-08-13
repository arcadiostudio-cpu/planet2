-- Adiciona todos os usuários especificados se eles ainda não existirem
-- Certifique-se de que os IDs são únicos.
-- As senhas são para demonstração; em produção, use hashing!

INSERT INTO users (id, name, role, is_admin, password)
SELECT 'user_andre', 'Andre', 'Gerente/Técnico', FALSE, 'andre123'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE id = 'user_andre');

INSERT INTO users (id, name, role, is_admin, password)
SELECT 'user_silvana', 'Silvana', 'Atendimento', FALSE, 'silvana123'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE id = 'user_silvana');

INSERT INTO users (id, name, role, is_admin, password)
SELECT 'user_maycon_ceo', 'Maycon', 'CEO', FALSE, 'maycon123'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE id = 'user_maycon_ceo');

INSERT INTO users (id, name, role, is_admin, password)
SELECT 'user_luiz', 'Luiz', 'Técnico', FALSE, 'luiz123'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE id = 'user_luiz');

INSERT INTO users (id, name, role, is_admin, password)
SELECT 'user_iza', 'Iza', 'Pós-venda', FALSE, 'iza123'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE id = 'user_iza');

INSERT INTO users (id, name, role, is_admin, password)
SELECT 'user_barbara', 'Barbara', 'Compras', FALSE, 'barbara123'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE id = 'user_barbara');

INSERT INTO users (id, name, role, is_admin, password)
SELECT 'user_mayara', 'Mayara', 'Org./Marketing', FALSE, 'mayara123'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE id = 'user_mayara');

-- Mantendo o administrador padrão para facilitar o acesso ao painel de administração
INSERT INTO users (id, name, role, is_admin, password)
SELECT 'admin_user_1', 'Administrador', 'Admin', TRUE, 'admin123'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE id = 'admin_user_1');

-- Mantendo o usuário comum padrão para o caso de não haver outros usuários de atendimento
INSERT INTO users (id, name, role, is_admin, password)
SELECT 'regular_user_1', 'Usuário Comum', 'Atendimento', FALSE, 'user123'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE id = 'regular_user_1');
