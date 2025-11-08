-- ====================================================================
-- CORREÇÃO DEFINITIVA: Função SECURITY DEFINER para validar criação de PEI
-- ====================================================================

-- 1. Criar função que valida permissões de criação de PEI
CREATE OR REPLACE FUNCTION can_create_pei(
  _paee_id uuid,
  _course_id uuid,
  _user_email text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Regra 1: Admin Global (Administração Geral)
  IF is_system_admin(_user_email) THEN
    RETURN TRUE;
  END IF;
  
  -- Regra 2: Admin/CLAI do grupo do PAEE
  -- Podem criar PEI para qualquer aluno do grupo
  IF EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = _paee_id
      AND (
        is_group_admin(_user_email, pa.group_id)
        OR user_has_profile_in_group(_user_email, pa.group_id, 'CLAI')
      )
  ) THEN
    RETURN TRUE;
  END IF;
  
  -- Regra 3: Coordenador do curso específico
  -- Só podem criar PEI para alunos do curso que coordenam
  IF EXISTS (
    SELECT 1 FROM courses c
    JOIN users u ON u.id = c.coordenador_id
    WHERE c.id = _course_id
      AND u.email = _user_email
  ) THEN
    RETURN TRUE;
  END IF;
  
  RETURN FALSE;
END;
$$;

-- 2. Remover política existente
DROP POLICY IF EXISTS "Criar PEI - Regras Completas" ON peis;

-- 3. Criar política usando a função (resolve problema de prefixo peis.)
CREATE POLICY "Criar PEI - Regras Completas"
ON peis
FOR INSERT
TO authenticated
WITH CHECK (
  can_create_pei(
    paee_id,      -- Valores sendo inseridos (sem prefixo peis.)
    course_id,
    (auth.jwt() ->> 'email')::text
  )
);

-- Comentário explicativo
COMMENT ON FUNCTION can_create_pei IS 
'Valida se usuário pode criar PEI: (1) Admin Global, (2) Admin/CLAI do grupo, (3) Coordenador do curso. Evita problema de prefixo peis. em INSERT.';

COMMENT ON POLICY "Criar PEI - Regras Completas" ON peis IS 
'Usa função can_create_pei() para validar INSERT. Resolve problema onde PostgreSQL adiciona prefixo peis. automaticamente.';