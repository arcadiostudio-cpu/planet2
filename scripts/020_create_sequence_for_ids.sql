-- Cria uma sequência para garantir IDs únicos

-- Cria uma sequência para IDs de atividades
CREATE SEQUENCE IF NOT EXISTS activity_id_seq START 1000;

-- Cria uma função para gerar IDs únicos
CREATE OR REPLACE FUNCTION generate_activity_id()
RETURNS TEXT AS $$
BEGIN
    RETURN 'activity_' || nextval('activity_id_seq')::text || '_' || extract(epoch from now())::bigint::text;
END;
$$ LANGUAGE plpgsql;

-- Testa a função
SELECT generate_activity_id() as sample_id;
SELECT generate_activity_id() as sample_id_2;
SELECT generate_activity_id() as sample_id_3;

SELECT 'Função de geração de ID criada!' as status;
