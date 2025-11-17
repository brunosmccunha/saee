-- FASE 1: Corrigir RPC get_dashboard_stats_responsible removendo filtros deleted_at

CREATE OR REPLACE FUNCTION public.get_dashboard_stats_responsible()
RETURNS json
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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
    -- Buscar IDs dos filhos (SEM filtro deleted_at)
    SELECT array_agg(id) INTO v_children_ids
    FROM users
    WHERE responsible_id = v_user_id;
    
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
    
    -- Contar dados APENAS dos filhos (SEM filtros deleted_at)
    SELECT json_build_object(
      'totalPaees', (SELECT COUNT(*) FROM paees WHERE student_id = ANY(v_children_ids)),
      'totalPeis', (SELECT COUNT(*) FROM peis p JOIN paees pa ON p.paee_id = pa.id WHERE pa.student_id = ANY(v_children_ids)),
      'totalPeas', (SELECT COUNT(*) FROM peas pe JOIN pei_disciplines pd ON pe.pei_discipline_id = pd.id JOIN peis p ON pd.pei_id = p.id JOIN paees pa ON p.paee_id = pa.id WHERE pa.student_id = ANY(v_children_ids)),
      'totalRais', (SELECT COUNT(*) FROM rais r JOIN peas pe ON r.pea_id = pe.id JOIN pei_disciplines pd ON pe.pei_discipline_id = pd.id JOIN peis p ON pd.pei_id = p.id JOIN paees pa ON p.paee_id = pa.id WHERE pa.student_id = ANY(v_children_ids)),
      'totalChildren', array_length(v_children_ids, 1),
      'dominantProfile', 'user',
      'isDocente', false
    ) INTO v_result;
    
    RETURN v_result;
  END IF;
  
  -- Se for Estudante
  IF v_user_type = 'Estudante' THEN
    SELECT json_build_object(
      'totalPaees', (SELECT COUNT(*) FROM paees WHERE student_id = v_user_id),
      'totalPeis', (SELECT COUNT(*) FROM peis p JOIN paees pa ON p.paee_id = pa.id WHERE pa.student_id = v_user_id),
      'totalPeas', (SELECT COUNT(*) FROM peas pe JOIN pei_disciplines pd ON pe.pei_discipline_id = pd.id JOIN peis p ON pd.pei_id = p.id JOIN paees pa ON p.paee_id = pa.id WHERE pa.student_id = v_user_id),
      'totalRais', (SELECT COUNT(*) FROM rais r JOIN peas pe ON r.pea_id = pe.id JOIN pei_disciplines pd ON pe.pei_discipline_id = pd.id JOIN peis p ON pd.pei_id = p.id JOIN paees pa ON p.paee_id = pa.id WHERE pa.student_id = v_user_id),
      'dominantProfile', 'user',
      'isDocente', false
    ) INTO v_result;
    
    RETURN v_result;
  END IF;
  
  -- Para outros tipos, retornar vazio
  RETURN '{}'::json;
END;
$function$;

COMMENT ON FUNCTION get_dashboard_stats_responsible IS 'FASE 1: Removidos filtros deleted_at que não existem nas tabelas';