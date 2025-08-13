-- Habilita Realtime para todas as tabelas de forma segura
-- Verifica se as tabelas já estão na publicação antes de adicionar

DO $$
DECLARE
    table_exists boolean;
BEGIN
    -- Verifica e adiciona a tabela 'users'
    SELECT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' AND tablename = 'users'
    ) INTO table_exists;
    
    IF NOT table_exists THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE users;
        RAISE NOTICE 'Tabela users adicionada à publicação supabase_realtime';
    ELSE
        RAISE NOTICE 'Tabela users já está na publicação supabase_realtime';
    END IF;

    -- Verifica e adiciona a tabela 'activities'
    SELECT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' AND tablename = 'activities'
    ) INTO table_exists;
    
    IF NOT table_exists THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE activities;
        RAISE NOTICE 'Tabela activities adicionada à publicação supabase_realtime';
    ELSE
        RAISE NOTICE 'Tabela activities já está na publicação supabase_realtime';
    END IF;

    -- Verifica e adiciona a tabela 'user_notes'
    SELECT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' AND tablename = 'user_notes'
    ) INTO table_exists;
    
    IF NOT table_exists THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE user_notes;
        RAISE NOTICE 'Tabela user_notes adicionada à publicação supabase_realtime';
    ELSE
        RAISE NOTICE 'Tabela user_notes já está na publicação supabase_realtime';
    END IF;

EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Erro ao configurar realtime: %', SQLERRM;
        -- Se a publicação não existir, tenta criar uma nova
        BEGIN
            CREATE PUBLICATION supabase_realtime FOR TABLE users, activities, user_notes;
            RAISE NOTICE 'Publicação supabase_realtime criada com todas as tabelas';
        EXCEPTION
            WHEN OTHERS THEN
                RAISE NOTICE 'Erro ao criar publicação: %', SQLERRM;
        END;
END $$;

-- Mostra o status final das tabelas na publicação
SELECT 
    'supabase_realtime' as publication_name,
    schemaname, 
    tablename,
    'ENABLED' as status
FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime'
AND tablename IN ('users', 'activities', 'user_notes')
ORDER BY tablename;
