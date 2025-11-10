-- Rollback das políticas RLS recursivas que causam loop infinito

-- 1. Remover política recursiva de pei_disciplines
DROP POLICY IF EXISTS "Coordenadores podem ver pei_disciplines dos seus cursos" ON pei_disciplines;

-- 2. Remover política recursiva de paees
DROP POLICY IF EXISTS "Coordenadores podem ver paees dos seus cursos" ON paees;

-- 3. Remover política recursiva de users (a mais problemática)
DROP POLICY IF EXISTS "Coordenadores podem ver estudantes dos seus cursos" ON users;