-- PROBLEMA 1: Criar função e trigger para notificações de autorização
CREATE OR REPLACE FUNCTION notify_authorization_required()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_student_id UUID;
  v_responsible_id UUID;
  v_student_name TEXT;
BEGIN
  -- Verificar se houve mudança para status pendente ou reautorização necessária
  IF (NEW.authorization_status = 'pending' OR NEW.requires_reauthorization = true) 
     AND (OLD.authorization_status IS DISTINCT FROM NEW.authorization_status 
          OR OLD.requires_reauthorization IS DISTINCT FROM NEW.requires_reauthorization) THEN
    
    -- Buscar dados do estudante
    SELECT u.id, u.name, u.responsible_id 
    INTO v_student_id, v_student_name, v_responsible_id
    FROM users u
    WHERE u.id = NEW.student_id;
    
    -- Notificar o estudante
    INSERT INTO notifications (user_id, type, title, message, document_type, document_id)
    VALUES (
      v_student_id,
      'authorization_required',
      'Autorização Necessária',
      'Você precisa autorizar o acesso ao seu PAEE. Clique aqui para revisar e autorizar.',
      'paee',
      NEW.id
    );
    
    -- Notificar o responsável (se existir)
    IF v_responsible_id IS NOT NULL THEN
      INSERT INTO notifications (user_id, type, title, message, document_type, document_id)
      VALUES (
        v_responsible_id,
        'authorization_required',
        'Autorização Necessária',
        'Você precisa autorizar o acesso ao PAEE de ' || v_student_name || '. Clique aqui para revisar e autorizar.',
        'paee',
        NEW.id
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Criar trigger
DROP TRIGGER IF EXISTS trigger_notify_authorization ON paees;
CREATE TRIGGER trigger_notify_authorization
AFTER UPDATE ON paees
FOR EACH ROW
EXECUTE FUNCTION notify_authorization_required();

-- PROBLEMA 2: Responsáveis sem acesso aos documentos
-- 2.1. Tabela paees - Substituir política existente
DROP POLICY IF EXISTS "Estudantes podem ver seus próprios PAEEs" ON paees;
DROP POLICY IF EXISTS "Estudantes e responsáveis podem ver PAEEs" ON paees;
CREATE POLICY "Estudantes e responsáveis podem ver PAEEs"
ON paees FOR SELECT
USING (
  student_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
  OR 
  student_id IN (
    SELECT id FROM users 
    WHERE responsible_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
  )
);

-- 2.2. Tabela peis
DROP POLICY IF EXISTS "Responsáveis podem ver PEIs dos menores" ON peis;
CREATE POLICY "Responsáveis podem ver PEIs dos menores"
ON peis FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM paees pa
    JOIN users u ON u.id = pa.student_id
    WHERE pa.id = peis.paee_id
    AND u.responsible_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
  )
);

-- 2.3. Tabela peas
DROP POLICY IF EXISTS "Responsáveis podem ver PEAs dos menores" ON peas;
CREATE POLICY "Responsáveis podem ver PEAs dos menores"
ON peas FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM pei_disciplines pd
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN users u ON u.id = pa.student_id
    WHERE pd.id = peas.pei_discipline_id
    AND u.responsible_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
  )
);

-- 2.4. Tabela rais
DROP POLICY IF EXISTS "Responsáveis podem ver RAIs dos menores" ON rais;
CREATE POLICY "Responsáveis podem ver RAIs dos menores"
ON rais FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM peas p
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN users u ON u.id = pa.student_id
    WHERE p.id = rais.pea_id
    AND u.responsible_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
  )
);

-- PROBLEMA 3: Professores sem acesso aos PAEEs
DROP POLICY IF EXISTS "Professores podem ver PAEEs via disciplinas" ON paees;
DROP POLICY IF EXISTS "Professores podem ver PAEEs dos estudantes que lecionam" ON paees;
CREATE POLICY "Professores podem ver PAEEs dos estudantes que lecionam"
ON paees FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM peis pei
    JOIN pei_disciplines pd ON pd.pei_id = pei.id
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE pei.paee_id = paees.id
    AND ud.user_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
    AND ud.active = true
  )
);

-- PROBLEMA 4 e 5: Coordenadores - Criar PEI apenas nos cursos que coordenam e no seu grupo
DROP POLICY IF EXISTS "Usuários autorizados podem criar PEIs" ON peis;
CREATE POLICY "Usuários autorizados podem criar PEIs"
ON peis FOR INSERT
WITH CHECK (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR 
  EXISTS (
    SELECT 1 FROM courses c
    WHERE c.id = course_id
    AND c.coordenador_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
    AND c.group_id = get_user_group_id((auth.jwt() ->> 'email'::text))
  )
);