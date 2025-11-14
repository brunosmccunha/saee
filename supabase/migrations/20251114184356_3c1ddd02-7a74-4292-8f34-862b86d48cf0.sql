-- Corrigir SECURITY DEFINER da deadline_alerts_view
DROP VIEW IF EXISTS public.deadline_alerts_view CASCADE;

-- Criar VIEW com SECURITY INVOKER (comportamento padrão seguro)
CREATE VIEW public.deadline_alerts_view 
WITH (security_invoker = true)
AS
SELECT * 
FROM public.deadline_alerts_enriched
WHERE 
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR responsavel_id = auth.uid()
  OR coordenador_id = auth.uid();

-- Garantir permissão sem OWNER TO postgres
GRANT SELECT ON public.deadline_alerts_view TO authenticated;

COMMENT ON VIEW public.deadline_alerts_view IS 'View segura com SECURITY INVOKER que aplica RLS via WHERE clause. Acesso restrito a admins de sistema, responsáveis e coordenadores.';