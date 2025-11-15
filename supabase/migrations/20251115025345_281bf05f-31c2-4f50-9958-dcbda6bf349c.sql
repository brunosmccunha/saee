-- Remover a versão antiga da função com ordem de parâmetros incorreta
-- Isso resolve o erro de ambiguidade: "Could not choose the best candidate function"
DROP FUNCTION IF EXISTS public.get_user_disciplines_optimized(
  p_user_email TEXT,
  p_search TEXT,
  p_status TEXT,
  p_page_size INTEGER,
  p_page INTEGER,
  p_sort_by TEXT,
  p_sort_order TEXT
);

-- A versão correta já existe e será mantida:
-- get_user_disciplines_optimized(p_user_email, p_search, p_status, p_sort_by, p_sort_order, p_page, p_page_size)
-- Esta versão implementa corretamente a regra da Administração Geral