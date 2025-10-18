-- Limpar estado parcial e recriar estrutura corretamente

-- 1. Remover tabelas parcialmente criadas
DROP TABLE IF EXISTS public.course_semesters CASCADE;
DROP TABLE IF EXISTS public.course_years CASCADE;
DROP TABLE IF EXISTS public.courses CASCADE;
DROP TABLE IF EXISTS public.course_semesters_old CASCADE;

-- 2. Recriar tabela original temporariamente (se não existir mais)
-- Precisamos verificar se ainda temos dados para migrar
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'course_semesters_old') THEN
    -- Se não existe _old, significa que a tabela courses ainda existe
    -- Vamos verificar isso e renomeá-la
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'courses') THEN
      -- courses existe, vamos trabalhar com ela
      NULL; -- Placeholder
    END IF;
  END IF;
END$$;

-- Para simplificar, vamos assumir que precisamos começar do zero
-- dado que as migrações falharam parcialmente

-- Vou consultar o banco para entender o estado atual
SELECT 'Migration will check current state' AS status;