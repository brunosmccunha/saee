-- Atualizar todos os usuários do tipo 'Servidor' para 'Docente'
UPDATE public.users
SET type = 'Docente'
WHERE type = 'Servidor';