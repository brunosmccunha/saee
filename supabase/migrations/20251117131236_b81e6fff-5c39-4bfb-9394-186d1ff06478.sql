-- FASE 1: Criar função RPC para dashboard de Responsáveis e Estudantes
CREATE OR REPLACE FUNCTION get_dashboard_stats_responsible()
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_user_type text;
  v_children_ids uuid[];
  v_result json;
BEGIN
  -- Verificar tipo de usuário
  SELECT type INTO v_user_type FROM users WHERE id = v_user_id;
  
  -- Se for Responsável
  IF v_user_type = 'Responsável' THEN
    -- Buscar IDs dos filhos
    SELECT array_agg(id) INTO v_children_ids
    FROM users
    WHERE responsible_id = v_user_id AND deleted_at IS NULL;
    
    -- Se não tem filhos, retornar vazio
    IF v_children_ids IS NULL OR array_length(v_children_ids, 1) = 0 THEN
      RETURN json_build_object(
        'totalPaees', 0,
        'totalPeis', 0,
        'totalPeas', 0,
        'totalRais', 0,
        'totalChildren', 0,
        'dominantProfile', 'user',
        'isDocente', false
      );
    END IF;
    
    -- Contar dados APENAS dos filhos
    SELECT json_build_object(
      'totalPaees', (SELECT COUNT(*) FROM paees WHERE student_id = ANY(v_children_ids) AND deleted_at IS NULL),
      'totalPeis', (SELECT COUNT(*) FROM peis p JOIN paees pa ON p.paee_id = pa.id WHERE pa.student_id = ANY(v_children_ids) AND p.deleted_at IS NULL),
      'totalPeas', (SELECT COUNT(*) FROM peas pe JOIN pei_disciplines pd ON pe.pei_discipline_id = pd.id JOIN peis p ON pd.pei_id = p.id JOIN paees pa ON p.paee_id = pa.id WHERE pa.student_id = ANY(v_children_ids) AND pe.deleted_at IS NULL),
      'totalRais', (SELECT COUNT(*) FROM rais r JOIN peas pe ON r.pea_id = pe.id JOIN pei_disciplines pd ON pe.pei_discipline_id = pd.id JOIN peis p ON pd.pei_id = p.id JOIN paees pa ON p.paee_id = pa.id WHERE pa.student_id = ANY(v_children_ids) AND r.deleted_at IS NULL),
      'totalChildren', array_length(v_children_ids, 1),
      'dominantProfile', 'user',
      'isDocente', false
    ) INTO v_result;
    
    RETURN v_result;
  END IF;
  
  -- Se for Estudante
  IF v_user_type = 'Estudante' THEN
    SELECT json_build_object(
      'totalPaees', (SELECT COUNT(*) FROM paees WHERE student_id = v_user_id AND deleted_at IS NULL),
      'totalPeis', (SELECT COUNT(*) FROM peis p JOIN paees pa ON p.paee_id = pa.id WHERE pa.student_id = v_user_id AND p.deleted_at IS NULL),
      'totalPeas', (SELECT COUNT(*) FROM peas pe JOIN pei_disciplines pd ON pe.pei_discipline_id = pd.id JOIN peis p ON pd.pei_id = p.id JOIN paees pa ON p.paee_id = pa.id WHERE pa.student_id = v_user_id AND pe.deleted_at IS NULL),
      'totalRais', (SELECT COUNT(*) FROM rais r JOIN peas pe ON r.pea_id = pe.id JOIN pei_disciplines pd ON pe.pei_discipline_id = pd.id JOIN peis p ON pd.pei_id = p.id JOIN paees pa ON p.paee_id = pa.id WHERE pa.student_id = v_user_id AND r.deleted_at IS NULL),
      'dominantProfile', 'user',
      'isDocente', false
    ) INTO v_result;
    
    RETURN v_result;
  END IF;
  
  -- Para outros tipos, retornar vazio
  RETURN '{}'::json;
END;
$$;

GRANT EXECUTE ON FUNCTION get_dashboard_stats_responsible() TO authenticated;

COMMENT ON FUNCTION get_dashboard_stats_responsible() IS 'Retorna estatísticas do dashboard filtradas para Responsáveis (apenas filhos) e Estudantes (apenas próprios dados)';