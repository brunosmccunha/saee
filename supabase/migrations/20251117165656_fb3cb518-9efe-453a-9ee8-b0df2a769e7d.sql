-- ========================================
-- CORRIGIR RLS POLICY PARA RESPONSÁVEL VER ESTUDANTES MENORES
-- ========================================

-- Drop policy existente
DROP POLICY IF EXISTS "users_read_own_data" ON public.users;

-- Recriar policy com lógica correta para responsáveis
CREATE POLICY "users_read_own_data" ON public.users
FOR SELECT
USING (
  -- Usuário vê próprio registro
  auth.uid() = id
  
  -- Admin global vê todos
  OR is_system_admin(get_current_user_email())
  
  -- ✅ CORREÇÃO: Responsável vê estudantes menores sob sua responsabilidade
  OR responsible_id = auth.uid()
  
  -- ✅ ADIÇÃO: Estudante menor vê dados do responsável
  OR id = (SELECT responsible_id FROM public.users WHERE id = auth.uid())
);

-- Comentário explicativo
COMMENT ON POLICY "users_read_own_data" ON public.users IS 
'Permite que:
- Usuários vejam próprio registro
- Admins vejam todos
- Responsáveis vejam estudantes menores (responsible_id = auth.uid())
- Estudantes menores vejam dados do responsável';