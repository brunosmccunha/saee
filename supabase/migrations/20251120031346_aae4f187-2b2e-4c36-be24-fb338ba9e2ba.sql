-- ========================================
-- CORREÇÃO: Desbloqueio de Acesso para Administração Geral
-- Remove políticas RESTRICTIVE que causam deadlock
-- Mantém segurança para usuários não autenticados
-- ========================================

-- ETAPA 1: Remover Políticas RESTRICTIVE Problemáticas
DROP POLICY IF EXISTS "restrict_unauthorized_access_users" ON public.users;
DROP POLICY IF EXISTS "restrict_anonymous_access_users" ON public.users;

-- ETAPA 2: Criar Política RESTRICTIVE Apenas para Anônimos
-- Bloqueia APENAS usuários não autenticados (anon role)
CREATE POLICY "block_anonymous_users_restrictive"
ON public.users
AS RESTRICTIVE
FOR ALL
TO anon
USING (false)
WITH CHECK (false);

-- ETAPA 3: Garantir que user_profiles permita acesso para SECURITY DEFINER
-- Adicionar política permissiva para user_profiles se não existir
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'user_profiles' 
    AND policyname = 'security_definer_access_user_profiles'
  ) THEN
    CREATE POLICY "security_definer_access_user_profiles"
    ON public.user_profiles
    AS PERMISSIVE
    FOR SELECT
    TO authenticated
    USING (true);
  END IF;
END $$;

-- ETAPA 4: Função de Debug (Temporária)
-- Para verificar permissões pós-implementação
CREATE OR REPLACE FUNCTION public.debug_my_permissions()
RETURNS TABLE(
  my_user_id uuid,
  my_email text,
  is_admin_geral boolean,
  is_system_admin boolean,
  profiles_count bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    auth.uid(),
    (SELECT email FROM auth.users WHERE id = auth.uid())::text,
    is_administracao_geral_member(),
    is_system_admin(auth.uid()),
    (SELECT COUNT(*) FROM user_profiles WHERE user_id = auth.uid());
END;
$$;

-- Comentário para documentação
COMMENT ON POLICY "block_anonymous_users_restrictive" ON public.users IS 
'Política RESTRICTIVE que bloqueia apenas usuários não autenticados (anon). Usuários autenticados são controlados pelas políticas PERMISSIVE existentes, evitando deadlock com funções SECURITY DEFINER.';

COMMENT ON FUNCTION public.debug_my_permissions() IS 
'Função temporária de debug para verificar permissões do usuário atual. Retorna user_id, email, status de admin e contagem de perfis.';