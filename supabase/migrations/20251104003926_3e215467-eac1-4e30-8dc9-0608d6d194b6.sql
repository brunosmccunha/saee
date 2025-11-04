-- SOLUÇÃO DEFINITIVA: Função SECURITY DEFINER para evitar recursão infinita em RLS

-- 1. Criar função SECURITY DEFINER que verifica acesso ao PEI
-- Esta função executa com privilégios elevados e NÃO aciona políticas RLS
CREATE OR REPLACE FUNCTION can_user_view_pei(user_email text, pei_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    -- Admin global
    is_system_admin(user_email)
    OR
    -- Coordenador do PEI
    EXISTS (
      SELECT 1 FROM peis p
      JOIN users u ON u.id = p.coordinator_id
      WHERE p.id = pei_id AND u.email = user_email
    )
    OR
    -- Professor que leciona disciplinas do PEI
    EXISTS (
      SELECT 1 FROM pei_disciplines pd
      JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
      JOIN users u ON u.id = ud.user_id
      WHERE pd.pei_id = pei_id 
        AND u.email = user_email
        AND ud.active = true
    )
    OR
    -- Estudante do PAEE
    EXISTS (
      SELECT 1 FROM peis p
      JOIN paees pa ON pa.id = p.paee_id
      JOIN users u ON u.id = pa.student_id
      WHERE p.id = pei_id AND u.email = user_email
    )
    OR
    -- Responsável do estudante
    EXISTS (
      SELECT 1 FROM peis p
      JOIN paees pa ON pa.id = p.paee_id
      JOIN users student ON student.id = pa.student_id
      JOIN users responsible ON responsible.id = student.responsible_id
      WHERE p.id = pei_id AND responsible.email = user_email
    )
$$;

-- 2. Remover TODAS as políticas problemáticas de SELECT que causam recursão
DROP POLICY IF EXISTS "Estudante pode ver seus PEIs" ON peis;
DROP POLICY IF EXISTS "Responsável pode ver PEIs dos menores" ON peis;
DROP POLICY IF EXISTS "Professor pode ver PEIs das disciplinas que leciona" ON peis;
DROP POLICY IF EXISTS "Coordenador pode ver PEIs do curso" ON peis;

-- 3. Criar UMA política simplificada que usa a função SECURITY DEFINER
CREATE POLICY "Usuários autorizados podem ver PEIs"
ON peis FOR SELECT
USING (can_user_view_pei((auth.jwt() ->> 'email')::text, id));

-- NOTA: Políticas de INSERT/UPDATE/DELETE do coordenador são mantidas pois não causam recursão
-- NOTA: Política "Admin Global tem acesso total a peis" é mantida pois usa is_system_admin() sem JOIN