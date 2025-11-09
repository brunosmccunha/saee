-- ==================================================
-- ETAPA 1: CORRIGIR RLS DO RAI (Segurança CRÍTICA)
-- ==================================================

-- 1.1. Criar função para verificar se usuário é professor do RAI
CREATE OR REPLACE FUNCTION user_is_rai_teacher(_user_email text, _rai_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM rais r
    JOIN peas p ON p.id = r.pea_id
    JOIN users u ON u.id = p.teacher_id
    WHERE r.id = _rai_id 
      AND u.email = _user_email
  )
$$;

-- 1.2. Deletar políticas RLS incorretas do rai_modules
DROP POLICY IF EXISTS "rai_modules_update_optimized" ON rai_modules;
DROP POLICY IF EXISTS "rai_modules_insert_optimized" ON rai_modules;

-- 1.3. Criar políticas RLS corretas (apenas Admin Geral + professor da disciplina)
CREATE POLICY "rai_modules_update_teachers_only" ON rai_modules
FOR UPDATE USING (
  is_system_admin((auth.jwt() ->> 'email')) OR 
  user_is_rai_teacher((auth.jwt() ->> 'email'), rai_id)
);

CREATE POLICY "rai_modules_insert_teachers_only" ON rai_modules
FOR INSERT WITH CHECK (
  is_system_admin((auth.jwt() ->> 'email')) OR 
  user_is_rai_teacher((auth.jwt() ->> 'email'), rai_id)
);

-- ==================================================
-- ETAPA 5: RASTREAR MÓDULOS PEI ALTERADOS
-- ==================================================

-- 5.1. Adicionar coluna para rastrear módulos PEI atualizados
ALTER TABLE peas 
ADD COLUMN IF NOT EXISTS pei_modules_updated jsonb DEFAULT '[]'::jsonb;

COMMENT ON COLUMN peas.pei_modules_updated IS 'Array de números dos módulos PEI que foram atualizados desde a última visualização pelo docente';