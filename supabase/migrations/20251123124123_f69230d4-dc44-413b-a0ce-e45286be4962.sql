-- Corrigir função notify_pei_updated para trabalhar corretamente com pei_modules
CREATE OR REPLACE FUNCTION public.notify_pei_updated()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  student_record RECORD;
  pei_record RECORD;
BEGIN
  -- Buscar o PEI completo usando pei_id da tabela pei_modules
  SELECT p.id, p.paee_id, p.status
  INTO pei_record
  FROM peis p
  WHERE p.id = NEW.pei_id;

  -- Se não encontrou o PEI, retornar sem notificar
  IF pei_record.id IS NULL THEN
    RETURN NEW;
  END IF;

  -- Buscar informações do estudante via paee_id do PEI
  SELECT 
    u.name, 
    u.responsible_id, 
    pa.group_id
  INTO student_record
  FROM paees pa
  JOIN users u ON u.id = pa.student_id
  WHERE pa.id = pei_record.paee_id;

  -- Notificar responsável se existir e o módulo foi marcado como completo
  IF student_record.responsible_id IS NOT NULL AND NEW.completed = TRUE THEN
    INSERT INTO notifications (user_id, title, message, type, document_type, document_id)
    VALUES (
      student_record.responsible_id,
      'PEI Atualizado',
      'O módulo ' || NEW.module_number || ' do PEI de ' || student_record.name || ' foi concluído',
      'pei_updated',
      'pei',
      NEW.pei_id
    );
  END IF;

  RETURN NEW;
END;
$function$;