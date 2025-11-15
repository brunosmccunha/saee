-- ============================================================================
-- SISTEMA DE CÓDIGOS DE ATIVAÇÃO DE CONTA
-- Implementação completa: tabela, índices, RLS policies e funções auxiliares
-- ============================================================================

-- 1. Criar tabela activation_codes
CREATE TABLE IF NOT EXISTS public.activation_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
  used_at TIMESTAMP WITH TIME ZONE,
  created_by UUID NOT NULL REFERENCES public.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  CONSTRAINT code_format CHECK (length(code) = 10)
);

-- 2. Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_activation_codes_code ON public.activation_codes(code);
CREATE INDEX IF NOT EXISTS idx_activation_codes_user_id ON public.activation_codes(user_id);
CREATE INDEX IF NOT EXISTS idx_activation_codes_expires_at ON public.activation_codes(expires_at);
CREATE INDEX IF NOT EXISTS idx_activation_codes_used_at ON public.activation_codes(used_at);

-- 3. Comentários para documentação
COMMENT ON TABLE public.activation_codes IS 'Códigos de ativação de conta para novos usuários';
COMMENT ON COLUMN public.activation_codes.code IS 'Código único de 10 caracteres para ativação';
COMMENT ON COLUMN public.activation_codes.user_id IS 'Usuário associado ao código';
COMMENT ON COLUMN public.activation_codes.expires_at IS 'Data de expiração do código (padrão: 30 dias)';
COMMENT ON COLUMN public.activation_codes.used_at IS 'Data/hora em que o código foi utilizado (NULL = não utilizado)';
COMMENT ON COLUMN public.activation_codes.created_by IS 'Administrador que gerou o código';

-- 4. Habilitar RLS
ALTER TABLE public.activation_codes ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies

-- Admins podem criar códigos
CREATE POLICY "admins_insert_activation_codes"
  ON public.activation_codes
  FOR INSERT
  TO authenticated
  WITH CHECK (
    is_system_admin(get_current_user_email()) OR
    has_role(auth.uid(), 'clai_admin'::app_role)
  );

-- Admins podem visualizar todos os códigos
CREATE POLICY "admins_view_activation_codes"
  ON public.activation_codes
  FOR SELECT
  TO authenticated
  USING (
    is_system_admin(get_current_user_email()) OR
    has_role(auth.uid(), 'clai_admin'::app_role) OR
    created_by = auth.uid()
  );

-- Admins podem atualizar códigos (marcar como usado)
CREATE POLICY "admins_update_activation_codes"
  ON public.activation_codes
  FOR UPDATE
  TO authenticated
  USING (
    is_system_admin(get_current_user_email()) OR
    has_role(auth.uid(), 'clai_admin'::app_role)
  );

-- Admins podem deletar códigos não utilizados
CREATE POLICY "admins_delete_unused_codes"
  ON public.activation_codes
  FOR DELETE
  TO authenticated
  USING (
    (is_system_admin(get_current_user_email()) OR has_role(auth.uid(), 'clai_admin'::app_role))
    AND used_at IS NULL
  );

-- 6. Função para gerar código único
CREATE OR REPLACE FUNCTION public.generate_unique_activation_code()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_code TEXT;
  v_exists BOOLEAN;
BEGIN
  LOOP
    -- Gerar código alfanumérico de 10 caracteres (formato: CONV-A7B9C2)
    v_code := 'CONV-' || upper(substring(md5(random()::text) from 1 for 6));
    
    -- Verificar se já existe
    SELECT EXISTS(SELECT 1 FROM public.activation_codes WHERE code = v_code) INTO v_exists;
    
    -- Se não existe, retornar
    IF NOT v_exists THEN
      RETURN v_code;
    END IF;
  END LOOP;
END;
$$;

-- 7. Função para validar código de ativação
CREATE OR REPLACE FUNCTION public.validate_activation_code(p_code TEXT)
RETURNS TABLE (
  is_valid BOOLEAN,
  user_id UUID,
  user_email TEXT,
  error_message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_code_record RECORD;
  v_user_email TEXT;
BEGIN
  -- Buscar código
  SELECT * INTO v_code_record
  FROM public.activation_codes
  WHERE code = p_code;
  
  -- Código não existe
  IF NOT FOUND THEN
    RETURN QUERY SELECT FALSE, NULL::UUID, NULL::TEXT, 'Código inválido'::TEXT;
    RETURN;
  END IF;
  
  -- Código já foi usado
  IF v_code_record.used_at IS NOT NULL THEN
    RETURN QUERY SELECT FALSE, NULL::UUID, NULL::TEXT, 'Código já foi utilizado'::TEXT;
    RETURN;
  END IF;
  
  -- Código expirado
  IF v_code_record.expires_at < NOW() THEN
    RETURN QUERY SELECT FALSE, NULL::UUID, NULL::TEXT, 'Código expirado'::TEXT;
    RETURN;
  END IF;
  
  -- Buscar email do usuário
  SELECT email INTO v_user_email
  FROM public.users
  WHERE id = v_code_record.user_id;
  
  -- Código válido
  RETURN QUERY SELECT TRUE, v_code_record.user_id, v_user_email, NULL::TEXT;
END;
$$;

-- 8. Função para limpeza automática de códigos expirados (executar periodicamente)
CREATE OR REPLACE FUNCTION public.cleanup_expired_activation_codes()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_deleted_count INTEGER;
BEGIN
  -- Deletar códigos expirados há mais de 90 dias
  DELETE FROM public.activation_codes
  WHERE expires_at < (NOW() - INTERVAL '90 days')
  AND used_at IS NULL;
  
  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
  
  RETURN v_deleted_count;
END;
$$;