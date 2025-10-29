-- 1. Criar tabela de histórico de autorizações
CREATE TABLE IF NOT EXISTS paee_authorization_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  paee_id uuid REFERENCES paees(id) ON DELETE CASCADE NOT NULL,
  authorized_by uuid REFERENCES users(id) NOT NULL,
  authorization_date timestamp NOT NULL DEFAULT NOW(),
  authorized boolean NOT NULL,
  authorizer_was_minor boolean NOT NULL,
  authorizer_age_at_time integer NOT NULL,
  authorizer_type text CHECK (authorizer_type IN ('student', 'responsible')) NOT NULL,
  notes text,
  created_at timestamp DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_paee_auth_history_paee_id ON paee_authorization_history(paee_id);
CREATE INDEX IF NOT EXISTS idx_paee_auth_history_date ON paee_authorization_history(authorization_date DESC);

-- 2. Alterar tabela paees - adicionar colunas se não existirem
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name = 'paees' AND column_name = 'authorization_status') THEN
    ALTER TABLE paees ADD COLUMN authorization_status text 
      CHECK (authorization_status IN ('pending', 'authorized', 'denied', 'revoked'))
      DEFAULT 'pending';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name = 'paees' AND column_name = 'last_authorization_change') THEN
    ALTER TABLE paees ADD COLUMN last_authorization_change timestamp;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name = 'paees' AND column_name = 'requires_reauthorization') THEN
    ALTER TABLE paees ADD COLUMN requires_reauthorization boolean DEFAULT false;
  END IF;
END $$;

-- 3. Função para verificar maioridade
CREATE OR REPLACE FUNCTION public.check_student_majority()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_birth_date date;
  v_age integer;
  v_was_minor_on_last_auth boolean;
  v_last_auth_date timestamp;
BEGIN
  -- Buscar data de nascimento
  SELECT birth_date INTO v_birth_date
  FROM users
  WHERE id = NEW.student_id;
  
  IF v_birth_date IS NULL THEN
    RETURN NEW;
  END IF;
  
  -- Calcular idade atual
  v_age := DATE_PART('year', AGE(CURRENT_DATE, v_birth_date));
  
  -- Verificar última autorização
  SELECT 
    authorizer_was_minor,
    authorization_date 
  INTO v_was_minor_on_last_auth, v_last_auth_date
  FROM paee_authorization_history
  WHERE paee_id = NEW.id 
    AND authorized = true
  ORDER BY authorization_date DESC
  LIMIT 1;
  
  -- Se agora é maior E última auth foi como menor
  IF v_age >= 18 AND v_was_minor_on_last_auth IS TRUE THEN
    NEW.requires_reauthorization := true;
  ELSE
    NEW.requires_reauthorization := false;
  END IF;
  
  RETURN NEW;
END;
$$;

-- 4. Criar trigger (drop se existir primeiro)
DROP TRIGGER IF EXISTS trigger_check_majority ON paees;

CREATE TRIGGER trigger_check_majority
  BEFORE UPDATE ON paees
  FOR EACH ROW
  EXECUTE FUNCTION check_student_majority();

-- 5. RLS Policies para a nova tabela
ALTER TABLE paee_authorization_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Usuários do grupo podem ver histórico" ON paee_authorization_history;
DROP POLICY IF EXISTS "Sistema pode inserir histórico" ON paee_authorization_history;

CREATE POLICY "Usuários do grupo podem ver histórico" ON paee_authorization_history
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM paees p
    WHERE p.id = paee_authorization_history.paee_id
    AND (
      p.group_id = get_user_group_id((auth.jwt() ->> 'email'))
      OR is_system_admin((auth.jwt() ->> 'email'))
    )
  )
);

CREATE POLICY "Sistema pode inserir histórico" ON paee_authorization_history
FOR INSERT
WITH CHECK (
  authorized_by = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'))
  OR is_system_admin((auth.jwt() ->> 'email'))
);