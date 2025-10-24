-- Função para verificar se curso tem dependências
CREATE OR REPLACE FUNCTION public.course_has_dependencies(course_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.course_periods WHERE course_id = course_uuid
  ) OR EXISTS (
    SELECT 1 FROM public.course_disciplines cd
    JOIN public.course_periods cp ON cp.id = cd.course_period_id
    WHERE cp.course_id = course_uuid
  )
$function$;

-- Função para verificar se disciplina tem dependências
CREATE OR REPLACE FUNCTION public.discipline_has_course_dependencies(discipline_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.course_disciplines WHERE discipline_id = discipline_uuid
  ) OR EXISTS (
    SELECT 1 FROM public.user_disciplines WHERE discipline_id = discipline_uuid
  )
$function$;

-- Função para verificar se usuário tem dependências
CREATE OR REPLACE FUNCTION public.user_has_dependencies(user_uuid uuid)
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT jsonb_build_object(
    'has_dependencies', (
      EXISTS (SELECT 1 FROM public.paees WHERE student_id = user_uuid) OR
      EXISTS (SELECT 1 FROM public.peis WHERE coordinator_id = user_uuid) OR
      EXISTS (SELECT 1 FROM public.user_disciplines WHERE user_id = user_uuid) OR
      EXISTS (SELECT 1 FROM public.user_bonds WHERE user_id = user_uuid)
    ),
    'paee_count', (SELECT COUNT(*) FROM public.paees WHERE student_id = user_uuid),
    'pei_count', (SELECT COUNT(*) FROM public.peis WHERE coordinator_id = user_uuid),
    'discipline_count', (SELECT COUNT(*) FROM public.user_disciplines WHERE user_id = user_uuid),
    'bond_count', (SELECT COUNT(*) FROM public.user_bonds WHERE user_id = user_uuid)
  )
$function$;

-- Função para verificar se PEI tem dependências
CREATE OR REPLACE FUNCTION public.pei_has_dependencies(pei_uuid uuid)
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT jsonb_build_object(
    'has_dependencies', (
      EXISTS (SELECT 1 FROM public.pei_modules WHERE pei_id = pei_uuid) OR
      EXISTS (SELECT 1 FROM public.pei_disciplines WHERE pei_id = pei_uuid)
    ),
    'module_count', (SELECT COUNT(*) FROM public.pei_modules WHERE pei_id = pei_uuid),
    'discipline_count', (SELECT COUNT(*) FROM public.pei_disciplines WHERE pei_id = pei_uuid)
  )
$function$;