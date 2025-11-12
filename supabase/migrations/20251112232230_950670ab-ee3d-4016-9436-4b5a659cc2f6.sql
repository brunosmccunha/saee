-- ========================================
-- MIGRATION PARTE 1: Adicionar novos valores ao enum app_role
-- ========================================
-- IMPORTANTE: Novos valores de enum devem ser commit antes de serem usados

DO $$ 
BEGIN
  -- Adicionar 'system_admin' se não existir
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'system_admin' AND enumtypid = 'app_role'::regtype) THEN
    ALTER TYPE app_role ADD VALUE 'system_admin';
  END IF;
END $$;

DO $$ 
BEGIN
  -- Adicionar 'clai_admin' se não existir
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'clai_admin' AND enumtypid = 'app_role'::regtype) THEN
    ALTER TYPE app_role ADD VALUE 'clai_admin';
  END IF;
END $$;

DO $$ 
BEGIN
  -- Adicionar 'coordinator' se não existir
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'coordinator' AND enumtypid = 'app_role'::regtype) THEN
    ALTER TYPE app_role ADD VALUE 'coordinator';
  END IF;
END $$;

DO $$ 
BEGIN
  -- Adicionar 'teacher' se não existir
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'teacher' AND enumtypid = 'app_role'::regtype) THEN
    ALTER TYPE app_role ADD VALUE 'teacher';
  END IF;
END $$;

DO $$ 
BEGIN
  -- Adicionar 'student' se não existir
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'student' AND enumtypid = 'app_role'::regtype) THEN
    ALTER TYPE app_role ADD VALUE 'student';
  END IF;
END $$;

DO $$ 
BEGIN
  -- Adicionar 'guardian' se não existir
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'guardian' AND enumtypid = 'app_role'::regtype) THEN
    ALTER TYPE app_role ADD VALUE 'guardian';
  END IF;
END $$;