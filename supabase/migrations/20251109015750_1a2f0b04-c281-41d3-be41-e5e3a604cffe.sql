-- Função para atualizar PEAs em massa (bulk update)
CREATE OR REPLACE FUNCTION update_peas_modules_bulk(
  p_discipline_ids uuid[],
  p_module_number int
)
RETURNS TABLE(updated_count int) AS $$
DECLARE
  v_updated_count int;
BEGIN
  -- Atualizar todos os PEAs de uma vez usando SQL avançado
  WITH updated_peas AS (
    UPDATE peas
    SET 
      pei_updated_at = NOW(),
      pei_modules_updated = (
        -- Mesclar módulo atual com array existente (sem duplicatas)
        SELECT jsonb_agg(DISTINCT elem ORDER BY elem)
        FROM (
          SELECT jsonb_array_elements_text(
            COALESCE(pei_modules_updated, '[]'::jsonb)
          )::int AS elem
          UNION
          SELECT p_module_number
        ) t
      )
    WHERE pei_discipline_id = ANY(p_discipline_ids)
    RETURNING id
  )
  SELECT COUNT(*)::int INTO v_updated_count FROM updated_peas;
  
  RETURN QUERY SELECT v_updated_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;