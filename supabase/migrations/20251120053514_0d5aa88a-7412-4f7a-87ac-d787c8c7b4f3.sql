-- ========================================
-- MIGRAÇÃO: Consolidação de funções de acesso ao PEI
-- Objetivo: Resolver ambiguidade "function name is not unique"
-- ========================================

-- FASE 1: Remover todas as versões existentes das funções ambíguas
DROP FUNCTION IF EXISTS public.user_can_view_pei(uuid, uuid) CASCADE;
DROP FUNCTION IF EXISTS public.user_can_view_pei(uuid) CASCADE;
DROP FUNCTION IF EXISTS public.user_can_access_pei(uuid) CASCADE;
DROP FUNCTION IF EXISTS public.get_pea_editing_data_secure(uuid) CASCADE;
DROP FUNCTION IF EXISTS public.get_user_deadline_alerts() CASCADE;

-- FASE 2: Criar função canônica única user_can_view_pei
-- Esta função consolida TODAS as regras de acesso a um PEI
CREATE OR REPLACE FUNCTION public.user_can_view_pei(pei_id uuid, p_user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_paee_group_id uuid;
BEGIN
  -- Regra 1: Bypass total para System Admin e Administração Geral
  IF is_system_admin(p_user_id) OR is_administracao_geral_member() THEN
    RETURN true;
  END IF;

  -- Buscar grupo do PAEE relacionado ao PEI
  SELECT pa.group_id INTO v_paee_group_id
  FROM peis p
  JOIN paees pa ON pa.id = p.paee_id
  WHERE p.id = pei_id;

  IF v_paee_group_id IS NULL THEN
    RETURN false;
  END IF;

  -- Regra 2: Próprio estudante
  IF EXISTS (
    SELECT 1 FROM peis p
    JOIN paees pa ON pa.id = p.paee_id
    WHERE p.id = pei_id 
    AND pa.student_id = p_user_id
  ) THEN
    RETURN true;
  END IF;

  -- Regra 3: Responsável do estudante
  IF EXISTS (
    SELECT 1 FROM peis p
    JOIN paees pa ON pa.id = p.paee_id
    JOIN users u ON u.id = pa.student_id
    WHERE p.id = pei_id 
    AND u.responsible_id = p_user_id
  ) THEN
    RETURN true;
  END IF;

  -- Regra 4: Administrador do grupo do PAEE
  IF EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles pr ON pr.id = up.profile_id
    WHERE up.user_id = p_user_id
    AND pr.group_id = v_paee_group_id
    AND pr.name IN ('Administradores', 'CLAI')
  ) THEN
    RETURN true;
  END IF;

  -- Regra 5: Coordenador do curso do estudante
  IF EXISTS (
    SELECT 1 FROM peis p
    JOIN paees pa ON pa.id = p.paee_id
    JOIN users student ON student.id = pa.student_id
    JOIN user_bonds ub ON ub.user_id = student.id
    JOIN courses c ON c.id = ub.course_id
    WHERE p.id = pei_id
    AND c.coordenador_id = p_user_id
    AND ub.active = true
  ) THEN
    RETURN true;
  END IF;

  -- Regra 6: Docente com vínculo ativo no curso do estudante
  -- (permite que docente do curso veja PEI antes mesmo de criar PEA)
  IF EXISTS (
    SELECT 1 FROM peis p
    JOIN paees pa ON pa.id = p.paee_id
    JOIN users student ON student.id = pa.student_id
    JOIN user_bonds ub ON ub.user_id = student.id
    JOIN courses c ON c.id = ub.course_id
    JOIN user_bonds ub_teacher ON ub_teacher.course_id = c.id
    WHERE p.id = pei_id
    AND ub.type = 'Estudante'
    AND ub.active = true
    AND ub_teacher.user_id = p_user_id
    AND ub_teacher.type = 'Docente'
    AND ub_teacher.active = true
  ) THEN
    RETURN true;
  END IF;

  -- Regra 7: Docente de disciplinas já vinculadas ao PEI (via PEAs)
  IF EXISTS (
    SELECT 1 FROM peis p
    JOIN pei_disciplines pd ON pd.pei_id = p.id
    JOIN peas pea ON pea.pei_discipline_id = pd.id
    WHERE p.id = pei_id
    AND pea.teacher_id = p_user_id
  ) THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$$;

-- FASE 3: Recriar user_can_access_pei como wrapper simples
CREATE OR REPLACE FUNCTION public.user_can_access_pei(pei_uuid uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT user_can_view_pei(pei_uuid);
$$;

-- FASE 4: Recriar get_pea_editing_data_secure
CREATE FUNCTION public.get_pea_editing_data_secure(p_pea_id uuid)
RETURNS TABLE(
  pea_id uuid,
  pei_discipline_id uuid,
  pei_updated_at timestamp with time zone,
  pea_updated_at timestamp with time zone,
  pei_id uuid,
  paee_id uuid,
  turno text,
  school_semester text,
  school_year integer,
  course_id uuid,
  course_name text,
  period_number integer,
  period_type text,
  student_id uuid,
  student_name text,
  student_identifier text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_pea_exists boolean;
  v_can_access boolean;
BEGIN
  -- Verificar se PEA existe
  SELECT EXISTS(SELECT 1 FROM peas WHERE id = p_pea_id) INTO v_pea_exists;
  
  IF NOT v_pea_exists THEN
    RAISE EXCEPTION 'PEA não encontrado';
  END IF;

  -- Verificar permissão usando função oficial
  SELECT user_can_access_pea_fast(p_pea_id, v_user_id) INTO v_can_access;
  
  IF NOT v_can_access THEN
    RAISE EXCEPTION 'Sem permissão para acessar este PEA';
  END IF;

  -- Retornar dados completos do PEA
  RETURN QUERY
  SELECT * FROM pea_editing_data WHERE pea_editing_data.pea_id = p_pea_id;
END;
$$;

-- FASE 5: Recriar get_user_deadline_alerts
CREATE FUNCTION public.get_user_deadline_alerts()
RETURNS TABLE(
  id uuid,
  tipo text,
  registro_id uuid,
  prazo_vencimento date,
  dias_ate_vencimento integer,
  status text,
  estudante_id uuid,
  estudante_nome text,
  estudante_identifier text,
  curso_id uuid,
  curso_nome text,
  coordenador_id uuid,
  responsavel_id uuid
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  RETURN QUERY
  SELECT 
    da.id,
    da.tipo,
    da.registro_id,
    da.prazo_vencimento,
    da.dias_ate_vencimento,
    da.status,
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT pa.student_id FROM peis p JOIN paees pa ON pa.id = p.paee_id WHERE p.id = da.registro_id)
      WHEN da.tipo = 'PEA' THEN (SELECT pa.student_id FROM peas pe JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id WHERE pe.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT pa.student_id FROM rais r JOIN peas pe ON pe.id = r.pea_id JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id WHERE r.id = da.registro_id)
    END as estudante_id,
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT u.name FROM peis p JOIN paees pa ON pa.id = p.paee_id JOIN users u ON u.id = pa.student_id WHERE p.id = da.registro_id)
      WHEN da.tipo = 'PEA' THEN (SELECT u.name FROM peas pe JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id JOIN users u ON u.id = pa.student_id WHERE pe.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT u.name FROM rais r JOIN peas pe ON pe.id = r.pea_id JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id JOIN users u ON u.id = pa.student_id WHERE r.id = da.registro_id)
    END as estudante_nome,
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT u.identifier FROM peis p JOIN paees pa ON pa.id = p.paee_id JOIN users u ON u.id = pa.student_id WHERE p.id = da.registro_id)
      WHEN da.tipo = 'PEA' THEN (SELECT u.identifier FROM peas pe JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id JOIN users u ON u.id = pa.student_id WHERE pe.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT u.identifier FROM rais r JOIN peas pe ON pe.id = r.pea_id JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id JOIN users u ON u.id = pa.student_id WHERE r.id = da.registro_id)
    END as estudante_identifier,
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT ub.course_id FROM peis p JOIN paees pa ON pa.id = p.paee_id JOIN user_bonds ub ON ub.user_id = pa.student_id WHERE p.id = da.registro_id AND ub.active = true LIMIT 1)
      WHEN da.tipo = 'PEA' THEN (SELECT ub.course_id FROM peas pe JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id JOIN user_bonds ub ON ub.user_id = pa.student_id WHERE pe.id = da.registro_id AND ub.active = true LIMIT 1)
      WHEN da.tipo = 'RAI' THEN (SELECT ub.course_id FROM rais r JOIN peas pe ON pe.id = r.pea_id JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id JOIN user_bonds ub ON ub.user_id = pa.student_id WHERE r.id = da.registro_id AND ub.active = true LIMIT 1)
    END as curso_id,
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT c.name FROM peis p JOIN paees pa ON pa.id = p.paee_id JOIN user_bonds ub ON ub.user_id = pa.student_id JOIN courses c ON c.id = ub.course_id WHERE p.id = da.registro_id AND ub.active = true LIMIT 1)
      WHEN da.tipo = 'PEA' THEN (SELECT c.name FROM peas pe JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id JOIN user_bonds ub ON ub.user_id = pa.student_id JOIN courses c ON c.id = ub.course_id WHERE pe.id = da.registro_id AND ub.active = true LIMIT 1)
      WHEN da.tipo = 'RAI' THEN (SELECT c.name FROM rais r JOIN peas pe ON pe.id = r.pea_id JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id JOIN user_bonds ub ON ub.user_id = pa.student_id JOIN courses c ON c.id = ub.course_id WHERE r.id = da.registro_id AND ub.active = true LIMIT 1)
    END as curso_nome,
    da.coordenador_id,
    da.responsavel_id
  FROM deadline_alerts da
  WHERE 
    (da.responsavel_id = v_user_id OR da.coordenador_id = v_user_id)
    AND da.status != 'concluido'
  ORDER BY da.dias_ate_vencimento ASC, da.prazo_vencimento ASC;
END;
$$;

-- FASE 6: Grant de permissões
GRANT EXECUTE ON FUNCTION public.user_can_view_pei(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.user_can_access_pei(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_pea_editing_data_secure(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_deadline_alerts() TO authenticated;