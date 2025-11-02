-- Atualizar periodicidade_avaliacao da tabela peas baseado no module_data
UPDATE peas
SET periodicidade_avaliacao = (
  SELECT (pm.module_data->>'periodicidade_avaliacao')::text
  FROM pea_modules pm
  WHERE pm.pea_id = peas.id AND pm.module_number = 1
)
WHERE EXISTS (
  SELECT 1 FROM pea_modules pm 
  WHERE pm.pea_id = peas.id 
  AND pm.module_data->>'periodicidade_avaliacao' IS NOT NULL
  AND peas.periodicidade_avaliacao IS NULL
);