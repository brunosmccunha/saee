-- FASE 5: Melhorias de Performance - Adicionar índices para otimizar queries

-- Índice para filtros de group_id em PAEEs
CREATE INDEX IF NOT EXISTS idx_paees_group_id ON public.paees(group_id);

-- Índice para filtros de teacher_id em PEAs
CREATE INDEX IF NOT EXISTS idx_peas_teacher_id ON public.peas(teacher_id);

-- Índice para filtros de created_by em RAIs
CREATE INDEX IF NOT EXISTS idx_rais_created_by ON public.rais(created_by);

-- Índice para melhorar buscas por pea_id em RAIs (foreign key)
CREATE INDEX IF NOT EXISTS idx_rais_pea_id ON public.rais(pea_id);

-- Índice para melhorar buscas por pei_discipline_id em PEAs
CREATE INDEX IF NOT EXISTS idx_peas_pei_discipline_id ON public.peas(pei_discipline_id);

-- Índice composto para filtros comuns em deadline_alerts
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_status_responsavel 
  ON public.deadline_alerts(status, responsavel_id);

CREATE INDEX IF NOT EXISTS idx_deadline_alerts_coordenador 
  ON public.deadline_alerts(coordenador_id);

-- Comentário explicativo
COMMENT ON INDEX idx_paees_group_id IS 'Otimiza queries de group_admin para filtrar PAEEs por grupo';
COMMENT ON INDEX idx_peas_teacher_id IS 'Otimiza queries de teachers para filtrar seus PEAs';
COMMENT ON INDEX idx_rais_created_by IS 'Otimiza queries para filtrar RAIs por criador';
COMMENT ON INDEX idx_deadline_alerts_status_responsavel IS 'Otimiza queries de deadline alerts por status e responsável';