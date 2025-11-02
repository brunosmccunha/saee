-- Adicionar campo para marcar quando PEI foi atualizado e PEA precisa revisão
ALTER TABLE peas ADD COLUMN IF NOT EXISTS pei_updated_at timestamp with time zone;

-- Comentário explicativo
COMMENT ON COLUMN peas.pei_updated_at IS 'Data da última atualização do PEI, usado para notificar docente sobre mudanças';