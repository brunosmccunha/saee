-- Atualizar função user_has_dependencies para considerar apenas documentos do sistema
-- Vínculos institucionais e disciplinas NÃO impedem exclusão
CREATE OR REPLACE FUNCTION public.user_has_dependencies(user_uuid uuid)
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT jsonb_build_object(
    'has_dependencies', (
      -- Apenas documentos do sistema impedem exclusão
      EXISTS (SELECT 1 FROM public.paees WHERE student_id = user_uuid OR created_by = user_uuid) OR
      EXISTS (SELECT 1 FROM public.peis WHERE coordinator_id = user_uuid OR created_by = user_uuid) OR
      EXISTS (SELECT 1 FROM public.peas WHERE teacher_id = user_uuid OR created_by = user_uuid) OR
      EXISTS (SELECT 1 FROM public.rais WHERE created_by = user_uuid)
    ),
    -- Contagens detalhadas para exibição
    'paee_count', (SELECT COUNT(*) FROM public.paees WHERE student_id = user_uuid OR created_by = user_uuid),
    'pei_count', (SELECT COUNT(*) FROM public.peis WHERE coordinator_id = user_uuid OR created_by = user_uuid),
    'pea_count', (SELECT COUNT(*) FROM public.peas WHERE teacher_id = user_uuid OR created_by = user_uuid),
    'rai_count', (SELECT COUNT(*) FROM public.rais WHERE created_by = user_uuid),
    -- Mantém contagens informativas (não bloqueiam exclusão)
    'discipline_count', (SELECT COUNT(*) FROM public.user_disciplines WHERE user_id = user_uuid),
    'bond_count', (SELECT COUNT(*) FROM public.user_bonds WHERE user_id = user_uuid)
  )
$$;