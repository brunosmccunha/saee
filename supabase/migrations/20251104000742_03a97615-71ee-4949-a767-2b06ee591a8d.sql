-- ============================================
-- CORREÇÃO FINAL: Substituir última política com query cruzada
-- ============================================

-- Criar função SECURITY DEFINER para responsáveis verem PEIs
CREATE OR REPLACE FUNCTION public.user_is_responsible_for_pei(_user_email text, _pei_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM peis p
    JOIN paees pa ON pa.id = p.paee_id
    JOIN users student ON student.id = pa.student_id
    JOIN users responsible ON responsible.id = student.responsible_id
    WHERE p.id = _pei_id
      AND responsible.email = _user_email
  )
$$;

-- Dropar e recriar política usando a função
DROP POLICY IF EXISTS "Responsável pode ver PEIs dos menores" ON peis;

CREATE POLICY "Responsável pode ver PEIs dos menores"
ON peis FOR SELECT
USING (
  user_is_responsible_for_pei((auth.jwt() ->> 'email'::text), id)
);