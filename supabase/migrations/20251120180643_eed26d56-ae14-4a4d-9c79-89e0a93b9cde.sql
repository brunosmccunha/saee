-- FASE 2: Criar tabela para rate limiting
CREATE TABLE IF NOT EXISTS public.rate_limit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  function_name text NOT NULL,
  user_email text,
  ip_address text,
  created_at timestamptz DEFAULT now()
);

-- Índice para performance em consultas por função e tempo
CREATE INDEX IF NOT EXISTS idx_rate_limit_function_time 
  ON public.rate_limit_logs(function_name, created_at);

-- Índice para consultas por email
CREATE INDEX IF NOT EXISTS idx_rate_limit_email_time 
  ON public.rate_limit_logs(user_email, created_at);

-- Habilitar RLS
ALTER TABLE public.rate_limit_logs ENABLE ROW LEVEL SECURITY;

-- Policy: Apenas admins podem ver logs de rate limit
CREATE POLICY "rate_limit_logs_select_admin" 
  ON public.rate_limit_logs FOR SELECT 
  TO authenticated 
  USING (is_system_admin(get_current_user_email()));

-- Policy: Service role pode inserir (edge functions)
-- Por padrão, service_role ignora RLS, então não precisamos de policy para INSERT

COMMENT ON TABLE public.rate_limit_logs IS 'Registra tentativas de acesso a edge functions para rate limiting';
COMMENT ON COLUMN public.rate_limit_logs.function_name IS 'Nome da edge function acessada';
COMMENT ON COLUMN public.rate_limit_logs.user_email IS 'Email do usuário que fez a requisição';
COMMENT ON COLUMN public.rate_limit_logs.ip_address IS 'Endereço IP da requisição';