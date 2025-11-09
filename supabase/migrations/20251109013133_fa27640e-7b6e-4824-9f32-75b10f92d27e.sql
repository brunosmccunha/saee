-- Limpar PEA e pei_discipline órfãos de "Artes"

-- Deletar notificações relacionadas ao PEA de Artes
DELETE FROM notifications 
WHERE document_type = 'pea' 
  AND document_id = '86784eee-06d5-42ff-997e-383310d904c7';

-- Deletar PEA de Artes (CASCADE deleta módulos)
DELETE FROM peas 
WHERE id = '86784eee-06d5-42ff-997e-383310d904c7';

-- Deletar pei_discipline de Artes
DELETE FROM pei_disciplines 
WHERE id = '1961c6d2-df0e-41fd-aa4e-ac87ce3263ea';