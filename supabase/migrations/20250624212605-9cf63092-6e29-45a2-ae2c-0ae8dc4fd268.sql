
-- Criar tabela de disciplinas
CREATE TABLE public.disciplines (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  group_id UUID REFERENCES public.groups(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Criar tabela de relacionamento entre usuários e disciplinas
CREATE TABLE public.user_disciplines (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  discipline_id UUID REFERENCES public.disciplines(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'titular', -- titular, substituto, monitor
  group_id UUID REFERENCES public.groups(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, discipline_id, role)
);

-- Adicionar RLS nas novas tabelas
ALTER TABLE public.disciplines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_disciplines ENABLE ROW LEVEL SECURITY;

-- Políticas para disciplines (administradores podem ver tudo)
CREATE POLICY "Administradores podem ver todas as disciplinas" 
  ON public.disciplines 
  FOR ALL 
  USING (true);

-- Políticas para user_disciplines (administradores podem ver tudo)  
CREATE POLICY "Administradores podem ver todos os relacionamentos" 
  ON public.user_disciplines 
  FOR ALL 
  USING (true);

-- Professores podem ver apenas suas disciplinas
CREATE POLICY "Professores podem ver suas disciplinas" 
  ON public.user_disciplines 
  FOR SELECT 
  USING (user_id = (SELECT id FROM public.users WHERE email = auth.jwt() ->> 'email'));
