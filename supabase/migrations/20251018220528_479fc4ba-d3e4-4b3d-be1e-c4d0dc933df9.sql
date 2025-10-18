-- Adicionar campos birth_date e responsible_id na tabela users
ALTER TABLE public.users 
ADD COLUMN birth_date DATE,
ADD COLUMN responsible_id UUID REFERENCES public.users(id) ON DELETE SET NULL;

-- Criar índice para melhorar performance das consultas
CREATE INDEX idx_users_responsible_id ON public.users(responsible_id);

-- Comentários para documentação
COMMENT ON COLUMN public.users.birth_date IS 'Data de nascimento do usuário para calcular idade e determinar se precisa de autorização de responsável';
COMMENT ON COLUMN public.users.responsible_id IS 'ID do responsável vinculado ao estudante menor de idade';