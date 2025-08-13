-- Adiciona o usuário 'Maycon' se ele ainda não existir
INSERT INTO users (id, name, role, is_admin, password)
SELECT 'maycon_user_ceo', 'Maycon', 'CEO', FALSE, 'maycon123'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE id = 'maycon_user_ceo');

-- Você pode adicionar outros usuários específicos aqui, se precisar.
-- Exemplo:
-- INSERT INTO users (id, name, role, is_admin, password)
-- SELECT 'outro_usuario_id', 'Nome do Outro Usuário', 'Função', FALSE, 'senha123'
-- WHERE NOT EXISTS (SELECT 1 FROM users WHERE id = 'outro_usuario_id');

-- Lembre-se: Para um ambiente de produção, você DEVE usar hashing de senhas
-- em vez de armazená-las em texto simples. Esta é uma configuração para demonstração.
