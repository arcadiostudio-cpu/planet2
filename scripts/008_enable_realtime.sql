-- Habilita Realtime para todas as tabelas de forma segura (verifica se já existe)
-- Remove as tabelas da publicação se já existirem e adiciona novamente

DO $$
BEGIN
    -- Remove as tabelas da publicação se já existirem
    BEGIN
        ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS users;
        ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS activities;
        ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS user_notes;
    EXCEPTION
        WHEN OTHERS THEN
            -- Ignora erros se a publicação não existir
            NULL;
    END;
    
    -- Adiciona as tabelas à publicação
    BEGIN
        ALTER PUBLICATION supabase_realtime ADD TABLE users;
        ALTER PUBLICATION supabase_realtime ADD TABLE activities; 
        ALTER PUBLICATION supabase_realtime ADD TABLE user_notes;
    EXCEPTION
        WHEN OTHERS THEN
            -- Se a publicação não existir, cria uma nova
            CREATE PUBLICATION supabase_realtime FOR TABLE users, activities, user_notes;
    END;
END $$;

-- Confirma que as tabelas estão na publicação
SELECT 
    schemaname, 
    tablename 
FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime'
ORDER BY schemaname, tablename;
