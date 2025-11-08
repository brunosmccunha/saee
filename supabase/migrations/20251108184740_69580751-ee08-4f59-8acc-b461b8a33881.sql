-- ====================================================================
-- CORREÇÃO DEFINITIVA DA POLÍTICA RLS PARA CRIAÇÃO DE PEI
-- ====================================================================

-- Remover TODAS as políticas de INSERT existentes
DROP POLICY IF EXISTS "Admin Global pode criar PEIs" ON peis;
DROP POLICY IF EXISTS "Coordenadores, CLAI e Admins podem criar PEI" ON peis;
DROP POLICY IF EXISTS "Usuários autenticados podem criar PAEEs" ON peis;

-- Criar política única e correta com regras de negócio definidas
CREATE POLICY "Criar PEI - Regras Completas"
ON peis
FOR INSERT
TO authenticated
WITH CHECK (
  -- Regra 1: Admin Global (Administração Geral)
  is_system_admin((auth.jwt() ->> 'email'::text))
  
  OR
  
  -- Regra 2: Administradores e CLAI do grupo
  -- Podem criar PEI para qualquer aluno do grupo
  EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = paee_id  -- SEM prefixo peis. (valor sendo inserido)
      AND (
        is_group_admin((auth.jwt() ->> 'email'::text), pa.group_id)
        OR
        user_has_profile_in_group((auth.jwt() ->> 'email'::text), pa.group_id, 'CLAI')
      )
  )
  
  OR
  
  -- Regra 3: Coordenadores de Curso
  -- Só podem criar PEI para alunos do curso específico que coordenam
  EXISTS (
    SELECT 1 
    FROM courses c
    JOIN users u ON u.id = c.coordenador_id
    WHERE c.id = course_id  -- Curso específico do PEI sendo criado
      AND u.email = (auth.jwt() ->> 'email'::text)
  )
);

-- Comentário explicativo
COMMENT ON POLICY "Criar PEI - Regras Completas" ON peis IS 
'Permite INSERT para: (1) Admins Globais, (2) Admins/CLAI do grupo (qualquer aluno), (3) Coordenadores (apenas alunos do seu curso). CRÍTICO: usa paee_id sem prefixo pois a row ainda não existe durante INSERT.';