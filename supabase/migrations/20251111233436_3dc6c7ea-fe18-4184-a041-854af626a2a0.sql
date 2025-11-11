-- Limpar notificações duplicadas de autorização
-- Manter apenas a mais recente (51f18c34-33eb-4526-97ae-6efd5ac6be9a criada em 23:24:44)
-- Deletar as 4 mais antigas

DELETE FROM notifications
WHERE id IN (
  '7921da75-009b-47a6-8eb8-d74b617499f7',  -- 23:20:35
  '12339626-1c39-4022-bb87-a9fd5f0035e5',  -- 23:21:08
  '1d4257e2-890b-438b-bb72-35cfc0df9c25',  -- 23:21:21
  '952995b7-7deb-42a8-bde5-cffaadd35647'   -- 23:24:26
);