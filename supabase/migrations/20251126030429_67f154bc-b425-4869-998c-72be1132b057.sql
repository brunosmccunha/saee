-- Correção manual: Remover pei_discipline órfão de Geografia I para aluna Alícia

DO $$
DECLARE
  v_admin_id uuid;
BEGIN
  -- Obter ID de um admin para registrar a remoção
  SELECT id INTO v_admin_id 
  FROM users 
  WHERE email = 'admin@sistema.com' 
  LIMIT 1;

  -- Se não encontrar admin@sistema.com, usar o primeiro system_admin
  IF v_admin_id IS NULL THEN
    SELECT u.id INTO v_admin_id
    FROM users u
    JOIN user_roles_cache urc ON urc.user_id = u.id
    WHERE 'system_admin' = ANY(urc.roles)
    LIMIT 1;
  END IF;

  -- 1. Registrar log antes de deletar (para auditoria)
  INSERT INTO pei_discipline_removal_log (
    pei_id,
    discipline_id,
    discipline_name,
    removed_by,
    removal_reason,
    had_pea,
    pea_id,
    pea_status,
    pea_teacher_id,
    pea_teacher_name,
    had_rai
  ) VALUES (
    '16e81d57-bff0-456f-a098-721a002e99cd',  -- pei_id da Alícia
    'f017ac16-1f8c-4beb-bbc0-f815aeee3a38',  -- discipline_id (Geografia I)
    'Geografia I',
    v_admin_id,
    'Correção manual: disciplina removida do módulo 8 mas pei_discipline não foi sincronizado',
    true,  -- had_pea
    'e078930a-9271-45ea-85eb-024c5dc5deda',  -- pea_id
    'Em elaboração',  -- pea_status
    '7c6bb921-1733-4db0-b2aa-78cd7c326bd5',  -- teacher_id (Andre)
    'Andre da Silva Santos',
    false  -- had_rai
  );

  -- 2. Deletar pei_discipline (CASCADE vai deletar o PEA automaticamente)
  DELETE FROM pei_disciplines 
  WHERE id = '7cec3b65-89c5-4766-9508-d2d48610d46a';

  -- 3. Enviar notificação ao professor Andre
  INSERT INTO notifications (
    user_id,
    type,
    title,
    message,
    document_type,
    document_id,
    metadata
  ) VALUES (
    '7c6bb921-1733-4db0-b2aa-78cd7c326bd5',  -- Andre da Silva Santos
    'discipline_removed',
    'Disciplina removida do PEI',
    'Sua disciplina Geografia I foi removida do PEI da estudante Alícia Thaís Alves de Oliveira Cunha. Justificativa: Correção manual - disciplina já havia sido removida do módulo 8.',
    'pei',
    '16e81d57-bff0-456f-a098-721a002e99cd',
    jsonb_build_object(
      'discipline_name', 'Geografia I',
      'student_name', 'Alícia Thaís Alves de Oliveira Cunha',
      'removal_reason', 'Correção manual - disciplina já havia sido removida do módulo 8'
    )
  );

  RAISE NOTICE 'Correção manual concluída: pei_discipline deletado, log registrado e professor notificado';
END $$;