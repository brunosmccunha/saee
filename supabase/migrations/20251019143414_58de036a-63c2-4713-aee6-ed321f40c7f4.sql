-- Atualizar tipo principal do usuário Bruno
UPDATE users 
SET type = 'Técnico Administrativo em Educação', 
    identifier = '1992878'
WHERE id = '74f356e1-2adb-4811-9e6a-e549a89c8b9e';

-- Remover vínculo de estudante duplicado
DELETE FROM user_bonds 
WHERE id = '65f5f7d2-f763-4605-8d8e-fb310bc55e05';

-- Reativar vínculo de TAE
UPDATE user_bonds 
SET active = true 
WHERE id = '55d1e7bd-9feb-4fbc-940c-21136b1a10fe';