-- Cria uma função para debugar problemas de RLS em tempo real

CREATE OR REPLACE FUNCTION debug_user_permissions(test_user_id TEXT)
RETURNS TABLE (
    setting_name TEXT,
    setting_value TEXT,
    is_admin BOOLEAN,
    can_create_activities BOOLEAN
) 
LANGUAGE plpgsql
AS $$
BEGIN
    -- Define o user_id temporariamente para teste
    PERFORM set_config('app.user_id', test_user_id, TRUE);
    
    RETURN QUERY
    SELECT 
        'app.user_id'::TEXT as setting_name,
        current_setting('app.user_id', TRUE)::TEXT as setting_value,
        private.get_user_is_admin(test_user_id) as is_admin,
        private.get_user_is_admin(test_user_id) as can_create_activities;
END;
$$;

-- Exemplo de uso:
-- SELECT * FROM debug_user_permissions('admin_user_1');
