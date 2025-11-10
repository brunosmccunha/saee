-- =====================================================
-- Otimização RLS: rai_modules
-- Problema: Statement timeout devido a 13 JOINs complexos
-- Solução: Função SECURITY DEFINER + Policy simples
-- =====================================================

-- 1. Criar função otimizada para verificar acesso a RAI modules
CREATE OR REPLACE FUNCTION user_can_view_rai_module(p_rai_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_user_email TEXT;
  v_is_admin BOOLEAN;
  v_pea_id UUID;
  v_teacher_id UUID;
BEGIN
  -- 1. Cache user info
  v_user_email := (auth.jwt() ->> 'email');
  
  -- 2. Check admin primeiro (mais rápido)
  v_is_admin := is_system_admin(v_user_email);
  IF v_is_admin THEN
    RETURN TRUE;
  END IF;
  
  -- 3. Get user_id
  SELECT id INTO v_user_id FROM users WHERE email = v_user_email LIMIT 1;
  IF v_user_id IS NULL THEN
    RETURN FALSE;
  END IF;
  
  -- 4. Check teacher (1 JOIN via índice FK)
  SELECT r.pea_id, p.teacher_id 
  INTO v_pea_id, v_teacher_id
  FROM rais r
  JOIN peas p ON p.id = r.pea_id
  WHERE r.id = p_rai_id;
  
  IF v_teacher_id = v_user_id THEN
    RETURN TRUE;
  END IF;
  
  -- 5. Check via user_disciplines (usa função existente otimizada)
  IF EXISTS (
    SELECT 1 
    FROM peas p
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    WHERE p.id = v_pea_id
      AND user_can_view_discipline(v_user_email, pd.discipline_id)
  ) THEN
    RETURN TRUE;
  END IF;
  
  RETURN FALSE;
END;
$$;

-- 2. Remover policies antigas e criar nova otimizada
DROP POLICY IF EXISTS "Docentes podem ver módulos RAI" ON rai_modules;
DROP POLICY IF EXISTS "rai_modules_select_optimized" ON rai_modules;

CREATE POLICY "rai_modules_select_fast"
ON rai_modules FOR SELECT
USING (user_can_view_rai_module(rai_id));

-- 3. Criar índices para otimizar queries
CREATE INDEX IF NOT EXISTS idx_rais_pea_id 
  ON rais(pea_id) 
  WHERE pea_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_peas_teacher_id 
  ON peas(teacher_id) 
  WHERE teacher_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_rai_modules_rai_id
  ON rai_modules(rai_id)
  WHERE rai_id IS NOT NULL;