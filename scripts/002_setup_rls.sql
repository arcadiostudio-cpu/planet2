-- Habilitar Row Level Security para todas as tabelas
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_notes ENABLE ROW LEVEL SECURITY;

-- Políticas para a tabela 'users'
-- Admins podem ver e atualizar todos os usuários
CREATE POLICY "Admins can view all users" ON users FOR SELECT USING (
  (SELECT is_admin FROM users WHERE id = current_setting('app.user_id', TRUE)::text) = TRUE
);
CREATE POLICY "Admins can update any user" ON users FOR UPDATE USING (
  (SELECT is_admin FROM users WHERE id = current_setting('app.user_id', TRUE)::text) = TRUE
);
-- Usuários podem ver a si mesmos
CREATE POLICY "Users can view themselves" ON users FOR SELECT USING (
  id = current_setting('app.user_id', TRUE)::text
);

-- Políticas para a tabela 'activities'
-- Admins podem gerenciar todas as atividades (CRUD)
CREATE POLICY "Admins can manage all activities" ON activities FOR ALL USING (
  (SELECT is_admin FROM users WHERE id = current_setting('app.user_id', TRUE)::text) = TRUE
);
-- Usuários atribuídos podem atualizar suas atividades
CREATE POLICY "Assigned users can update their activities" ON activities FOR UPDATE USING (
  current_setting('app.user_id', TRUE)::text = ANY(assigned_to)
);
-- Todos os usuários podem ver todas as atividades
CREATE POLICY "All users can view activities" ON activities FOR SELECT USING (
  TRUE
);

-- Políticas para a tabela 'user_notes'
-- Usuários podem gerenciar suas próprias anotações (CRUD)
CREATE POLICY "Users can manage their own notes" ON user_notes FOR ALL USING (
  user_id = current_setting('app.user_id', TRUE)::text
);

-- Função para definir o ID do usuário na sessão (para RLS)
-- Esta função será chamada no backend ou em um Server Action para definir o ID do usuário logado
CREATE OR REPLACE FUNCTION set_user_id(user_id TEXT)
RETURNS VOID AS $$
BEGIN
  PERFORM set_config('app.user_id', user_id, FALSE);
END;
$$ LANGUAGE plpgsql;
