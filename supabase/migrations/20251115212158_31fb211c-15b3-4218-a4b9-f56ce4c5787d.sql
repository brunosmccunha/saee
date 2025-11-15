-- Corrigir tipo de periodo na função get_user_deadline_alerts
DROP FUNCTION IF EXISTS public.get_user_deadline_alerts();

CREATE OR REPLACE FUNCTION public.get_user_deadline_alerts()
RETURNS TABLE (
  id uuid,
  tipo text,
  registro_id uuid,
  responsavel_id uuid,
  coordenador_id uuid,
  prazo_vencimento date,
  dias_ate_vencimento integer,
  status text,
  criado_em timestamp with time zone,
  atualizado_em timestamp with time zone,
  responsavel_nome text,
  estudante_nome text,
  estudante_identifier text,
  curso_nome text,
  periodo integer,  -- ✅ CORRIGIDO: mudado de text para integer
  turno text,
  disciplina_nome text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    dav.id,
    dav.tipo,
    dav.registro_id,
    dav.responsavel_id,
    dav.coordenador_id,
    dav.prazo_vencimento,
    dav.dias_ate_vencimento,
    dav.status,
    dav.criado_em,
    dav.atualizado_em,
    dav.responsavel_nome,
    dav.estudante_nome,
    dav.estudante_identifier,
    dav.curso_nome,
    dav.periodo,
    dav.turno,
    dav.disciplina_nome
  FROM deadline_alerts_view dav;
END;
$$;

COMMENT ON FUNCTION public.get_user_deadline_alerts() IS 'Retorna alertas de prazo filtrados por permissões do usuário atual';