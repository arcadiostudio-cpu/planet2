-- Tabela de usuários (perfis da aplicação)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, -- Usaremos o ID do usuário para vincular ao auth.users se necessário, mas aqui é o ID da nossa aplicação
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  is_admin BOOLEAN NOT NULL DEFAULT FALSE,
  password TEXT -- ATENÇÃO: Armazenar senhas em texto simples é INSEGURO para produção. Use hashing!
);

-- Tabela de atividades
CREATE TABLE IF NOT EXISTS activities (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  assigned_to TEXT[] NOT NULL, -- Array de IDs de usuários
  priority TEXT NOT NULL,
  due_date TEXT,
  objectives TEXT[], -- Array de strings
  category TEXT NOT NULL,
  frequency INTEGER NOT NULL,
  is_recurring BOOLEAN NOT NULL DEFAULT FALSE,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TEXT NOT NULL,
  status TEXT NOT NULL,
  cancellation_reason TEXT,
  created_by TEXT NOT NULL -- ID do usuário que criou a atividade (admin)
);

-- Tabela de anotações do usuário
CREATE TABLE IF NOT EXISTS user_notes (
  id TEXT PRIMARY KEY,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL,
  user_id TEXT NOT NULL -- ID do usuário proprietário da anotação
);
