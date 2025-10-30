-- Criar vínculo ativo de Docente para Giovanni
INSERT INTO user_bonds (user_id, type, identifier, active)
VALUES ('17eb921f-6747-489e-9b3c-cdc8cc5e3372', 'Docente', '1214831', true)
ON CONFLICT DO NOTHING;