-- Criar tabela de auditoria
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
  old_data JSONB,
  new_data JSONB,
  user_id UUID,
  user_email TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Index para melhorar performance de consultas
CREATE INDEX idx_audit_logs_table_name ON public.audit_logs(table_name);
CREATE INDEX idx_audit_logs_record_id ON public.audit_logs(record_id);
CREATE INDEX idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

-- Habilitar RLS
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Policy para admins verem todos os logs
CREATE POLICY "Admins podem ver todos os logs de auditoria"
ON public.audit_logs
FOR SELECT
USING (is_system_admin((auth.jwt() ->> 'email'::text)));

-- Policy para usuários verem suas próprias ações
CREATE POLICY "Usuários podem ver seus próprios logs"
ON public.audit_logs
FOR SELECT
USING (user_email = (auth.jwt() ->> 'email'::text));

-- Função genérica de auditoria
CREATE OR REPLACE FUNCTION public.audit_trigger_func()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_user_email TEXT;
BEGIN
  -- Capturar informações do usuário
  v_user_email := (auth.jwt() ->> 'email'::text);
  
  SELECT id INTO v_user_id 
  FROM users 
  WHERE email = v_user_email 
  LIMIT 1;
  
  -- INSERT
  IF (TG_OP = 'INSERT') THEN
    INSERT INTO audit_logs (table_name, record_id, action, new_data, user_id, user_email)
    VALUES (TG_TABLE_NAME, NEW.id, 'INSERT', to_jsonb(NEW), v_user_id, v_user_email);
    RETURN NEW;
  
  -- UPDATE
  ELSIF (TG_OP = 'UPDATE') THEN
    INSERT INTO audit_logs (table_name, record_id, action, old_data, new_data, user_id, user_email)
    VALUES (TG_TABLE_NAME, NEW.id, 'UPDATE', to_jsonb(OLD), to_jsonb(NEW), v_user_id, v_user_email);
    RETURN NEW;
  
  -- DELETE
  ELSIF (TG_OP = 'DELETE') THEN
    INSERT INTO audit_logs (table_name, record_id, action, old_data, user_id, user_email)
    VALUES (TG_TABLE_NAME, OLD.id, 'DELETE', to_jsonb(OLD), v_user_id, v_user_email);
    RETURN OLD;
  END IF;
  
  RETURN NULL;
END;
$$;

-- Criar triggers para tabelas críticas
CREATE TRIGGER audit_paees_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.paees
FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

CREATE TRIGGER audit_peis_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.peis
FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

CREATE TRIGGER audit_peas_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.peas
FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

CREATE TRIGGER audit_rais_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.rais
FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

CREATE TRIGGER audit_users_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.users
FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

CREATE TRIGGER audit_courses_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.courses
FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

CREATE TRIGGER audit_disciplines_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.disciplines
FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

CREATE TRIGGER audit_user_bonds_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.user_bonds
FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

CREATE TRIGGER audit_pei_disciplines_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.pei_disciplines
FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

CREATE TRIGGER audit_paee_modules_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.paee_modules
FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

CREATE TRIGGER audit_pei_modules_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.pei_modules
FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

CREATE TRIGGER audit_pea_modules_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.pea_modules
FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

CREATE TRIGGER audit_rai_modules_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.rai_modules
FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();