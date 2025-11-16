-- ========================================
-- CORREÇÃO DEFINITIVA: TRIGGER + SECURITY DEFINER PARA PAEES INSERT
-- Objetivo: Validar INSERT independente de auth.uid()
-- Problema: auth.uid() retorna NULL para Jacqueline no contexto PostgreSQL
-- Solução: Trigger BEFORE INSERT com validação via auth.jwt() ->> 'email'
-- ========================================

-- ETAPA 1: Criar função de validação com SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.validate_paee_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_email TEXT;
  v_user_id UUID;
  v_has_permission BOOLEAN;
BEGIN
  -- Capturar email do JWT
  v_user_email := (auth.jwt() ->> 'email'::text);
  
  -- Validar se há usuário autenticado
  IF v_user_email IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado. É necessário estar logado para criar um PAEE.'
      USING ERRCODE = 'PEXC1';
  END IF;
  
  -- Buscar user_id do usuário autenticado
  SELECT id INTO v_user_id
  FROM public.users
  WHERE email = v_user_email
  LIMIT 1;
  
  -- Validar se o usuário existe
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário % não encontrado no sistema. Contate o administrador.', v_user_email
      USING ERRCODE = 'PEXC2';
  END IF;
  
  -- Forçar created_by para o usuário autenticado
  NEW.created_by := v_user_id;
  
  -- Validar permissão usando a função existente
  v_has_permission := public.user_has_insert_paee_permission(v_user_id, NEW.group_id);
  
  -- Bloquear se não tiver permissão
  IF NOT v_has_permission THEN
    RAISE EXCEPTION 'Usuário % não possui permissão para criar PAEE no grupo especificado.', v_user_email
      USING ERRCODE = 'PEXC3',
            HINT = 'Verifique se você possui o perfil CLAI ou Administrador no grupo correto.';
  END IF;
  
  -- Permitir INSERT
  RETURN NEW;
END;
$$;

-- ETAPA 2: Criar trigger BEFORE INSERT
DROP TRIGGER IF EXISTS validate_paee_insert_trigger ON public.paees;

CREATE TRIGGER validate_paee_insert_trigger
  BEFORE INSERT ON public.paees
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_paee_insert();

-- ETAPA 3: Remover política RLS híbrida antiga
DROP POLICY IF EXISTS "paees_insert_hybrid_validation" ON public.paees;

-- ETAPA 4: Criar política RLS simplificada (apenas verifica autenticação)
CREATE POLICY "paees_insert_authenticated_only" ON public.paees
FOR INSERT 
TO authenticated
WITH CHECK (
  -- Trigger já validou permissões, apenas verificar que está autenticado
  (auth.jwt() ->> 'email'::text) IS NOT NULL
);

-- ETAPA 5: Adicionar comentários
COMMENT ON FUNCTION public.validate_paee_insert() IS 
'Valida INSERT em paees usando auth.jwt() ao invés de auth.uid(). Define created_by automaticamente e valida permissões via user_has_insert_paee_permission().';

COMMENT ON POLICY "paees_insert_authenticated_only" ON public.paees IS 
'Política simplificada que apenas verifica autenticação. A validação real de permissões é feita pelo trigger validate_paee_insert_trigger.';