-- ========================================
-- FASE 1: REMOVER TABELAS SENSÍVEIS DA API PÚBLICA
-- ========================================

-- Remover acesso direto à tabela users via API REST/GraphQL
-- Apenas funções SECURITY DEFINER backend poderão acessar
REVOKE ALL ON TABLE public.users FROM anon, authenticated;

-- Permitir SELECT apenas na view segura users_safe_list
GRANT SELECT ON TABLE public.users_safe_list TO authenticated;

-- Remover acesso direto à tabela activation_codes via API REST/GraphQL
REVOKE ALL ON TABLE public.activation_codes FROM anon, authenticated;

-- Permitir SELECT apenas na view segura activation_codes_safe_list
GRANT SELECT ON TABLE public.activation_codes_safe_list TO authenticated;

-- ========================================
-- FASE 3: DOCUMENTAR VIEWS COM COMENTÁRIOS
-- ========================================

-- Documentar users_safe_list
COMMENT ON VIEW public.users_safe_list IS 
'View segura para listagem de usuários. Ofusca dados sensíveis (email, identifier, birth_date) 
para usuários sem permissão via função SECURITY DEFINER user_can_view_sensitive_data().
Esta view NÃO é SECURITY DEFINER em si - apenas utiliza funções SECURITY DEFINER internamente
para evitar recursão RLS. Isso é uma prática correta de segurança recomendada pelo Supabase.';

-- Documentar activation_codes_safe_list
COMMENT ON VIEW public.activation_codes_safe_list IS 
'View segura para códigos de ativação. Ofusca códigos completos mostrando apenas últimos 4 caracteres (***-1234).
Calcula status automaticamente (used, expired, pending). Inclui filtro WHERE embutido que permite acesso apenas para:
- System admins (is_system_admin)
- CLAI admins (has_role clai_admin)
- Criador do código (created_by = auth.uid())
Esta view NÃO é SECURITY DEFINER, mas usa funções SECURITY DEFINER para verificações de permissão.';

-- ========================================
-- RESULTADO ESPERADO
-- ========================================
-- ✅ supabase.from('users').select() → 403 Forbidden
-- ✅ supabase.from('users_safe_list').select() → Dados ofuscados
-- ✅ supabase.from('activation_codes').select() → 403 Forbidden  
-- ✅ supabase.from('activation_codes_safe_list').select() → Códigos ofuscados
-- ✅ Funções SECURITY DEFINER backend continuam acessando tabelas originais