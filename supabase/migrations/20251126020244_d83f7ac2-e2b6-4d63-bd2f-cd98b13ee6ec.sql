-- =====================================================
-- CORREÇÃO: notify_pei_updated() e notify_paee_updated()
-- =====================================================
-- Data: 2025-11-25
-- Problema: u.group_id não existe em users, está em paees
-- Impacto: save_pei_module_secure, Module8Form.tsx
-- Rollback: Automático via EXCEPTION handler
-- =====================================================

DO $$
DECLARE
  v_old_pei_func TEXT;
  v_old_paee_func TEXT;
BEGIN
  RAISE NOTICE '[FIX] Iniciando correção de funções de notificação...';
  
  -- ==========================================
  -- BACKUP: Salvar funções antigas
  -- ==========================================
  RAISE NOTICE '[STEP 1/4] Fazendo backup das funções antigas...';
  
  SELECT pg_get_functiondef(oid) INTO v_old_pei_func
  FROM pg_proc
  WHERE proname = 'notify_pei_updated' AND pronamespace = 'public'::regnamespace;
  
  SELECT pg_get_functiondef(oid) INTO v_old_paee_func
  FROM pg_proc
  WHERE proname = 'notify_paee_updated' AND pronamespace = 'public'::regnamespace;
  
  RAISE NOTICE '[STEP 1/4] ✓ Backup realizado';
  
  -- ==========================================
  -- CORREÇÃO 1: notify_pei_updated()
  -- ==========================================
  RAISE NOTICE '[STEP 2/4] Corrigindo notify_pei_updated()...';
  
  CREATE OR REPLACE FUNCTION public.notify_pei_updated()
  RETURNS TRIGGER AS $func$
  DECLARE
    v_pei_id UUID;
    v_paee_id UUID;
    v_student_name TEXT;
    v_student_group_id UUID;
    v_module_number INTEGER;
    v_module_name TEXT;
    v_coordinator_id UUID;
    v_course_id UUID;
    admin_record RECORD;
    teacher_record RECORD;
  BEGIN
    -- 1. Identificar pei_id (vem de pei_modules ou peis)
    IF TG_TABLE_NAME = 'pei_modules' THEN
      v_pei_id := NEW.pei_id;
      v_module_number := NEW.module_number;
    ELSE
      v_pei_id := NEW.id;
      v_module_number := NULL;
    END IF;
    
    -- 2. Buscar dados do PEI
    SELECT p.paee_id, p.coordinator_id, p.course_id
    INTO v_paee_id, v_coordinator_id, v_course_id
    FROM peis p
    WHERE p.id = v_pei_id;
    
    -- 3. Buscar estudante e group_id via PAEE
    SELECT u.name, pa.group_id 
    INTO v_student_name, v_student_group_id
    FROM paees pa
    JOIN users u ON u.id = pa.student_id
    WHERE pa.id = v_paee_id;
    
    -- 4. Nome do módulo (se aplicável)
    IF v_module_number IS NOT NULL THEN
      v_module_name := 'Módulo ' || v_module_number;
    ELSE
      v_module_name := 'PEI';
    END IF;
    
    -- 5. Notificar Administradores e CLAI do grupo
    FOR admin_record IN
      SELECT DISTINCT up.user_id
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE p.group_id = v_student_group_id
        AND p.name IN ('Administradores', 'CLAI')
        AND up.user_id != COALESCE(auth.uid(), '00000000-0000-0000-0000-000000000000'::uuid)
    LOOP
      INSERT INTO notifications (user_id, type, title, message, document_type, document_id)
      VALUES (
        admin_record.user_id,
        'pei_atualizado',
        'PEI atualizado',
        'O ' || v_module_name || ' do estudante ' || COALESCE(v_student_name, 'sem nome') || ' foi atualizado.',
        'pei',
        v_pei_id
      );
    END LOOP;
    
    -- 6. Notificar coordenador do curso
    IF v_course_id IS NOT NULL THEN
      SELECT coordenador_id INTO v_coordinator_id FROM courses WHERE id = v_course_id;
      
      IF v_coordinator_id IS NOT NULL AND v_coordinator_id != COALESCE(auth.uid(), '00000000-0000-0000-0000-000000000000'::uuid) THEN
        INSERT INTO notifications (user_id, type, title, message, document_type, document_id)
        VALUES (
          v_coordinator_id,
          'pei_atualizado',
          'PEI atualizado',
          'O ' || v_module_name || ' do estudante ' || COALESCE(v_student_name, 'sem nome') || ' foi atualizado.',
          'pei',
          v_pei_id
        );
      END IF;
    END IF;
    
    -- 7. Notificar docentes vinculados
    FOR teacher_record IN
      SELECT DISTINCT pea.teacher_id
      FROM pei_disciplines pd
      JOIN peas pea ON pea.pei_discipline_id = pd.id
      WHERE pd.pei_id = v_pei_id
        AND pea.teacher_id IS NOT NULL
        AND pea.teacher_id != COALESCE(auth.uid(), '00000000-0000-0000-0000-000000000000'::uuid)
    LOOP
      INSERT INTO notifications (user_id, type, title, message, document_type, document_id)
      VALUES (
        teacher_record.teacher_id,
        'pei_atualizado',
        'PEI atualizado',
        'O ' || v_module_name || ' do estudante ' || COALESCE(v_student_name, 'sem nome') || ' foi atualizado.',
        'pei',
        v_pei_id
      );
    END LOOP;
    
    RETURN NEW;
  END;
  $func$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
  
  RAISE NOTICE '[STEP 2/4] ✓ notify_pei_updated() corrigida';
  
  -- ==========================================
  -- CORREÇÃO 2: notify_paee_updated()
  -- ==========================================
  RAISE NOTICE '[STEP 3/4] Corrigindo notify_paee_updated()...';
  
  CREATE OR REPLACE FUNCTION public.notify_paee_updated()
  RETURNS TRIGGER AS $func$
  DECLARE
    v_student_name TEXT;
    v_student_group_id UUID;
    admin_record RECORD;
    coordinator_record RECORD;
  BEGIN
    -- 1. Buscar nome do estudante
    SELECT name INTO v_student_name
    FROM users
    WHERE id = NEW.student_id;
    
    -- 2. group_id vem direto de NEW (paees já tem group_id)
    v_student_group_id := NEW.group_id;
    
    -- 3. Notificar Administradores e CLAI do grupo
    FOR admin_record IN
      SELECT DISTINCT up.user_id
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE p.group_id = v_student_group_id
        AND p.name IN ('Administradores', 'CLAI')
        AND up.user_id != COALESCE(auth.uid(), '00000000-0000-0000-0000-000000000000'::uuid)
    LOOP
      INSERT INTO notifications (user_id, type, title, message, document_type, document_id)
      VALUES (
        admin_record.user_id,
        'paee_atualizado',
        'PAEE atualizado',
        'O PAEE do estudante ' || COALESCE(v_student_name, 'sem nome') || ' foi atualizado.',
        'paee',
        NEW.id
      );
    END LOOP;
    
    -- 4. Notificar coordenadores dos cursos do estudante
    FOR coordinator_record IN
      SELECT DISTINCT c.coordenador_id
      FROM user_bonds ub
      JOIN courses c ON c.id = ub.course_id
      WHERE ub.user_id = NEW.student_id
        AND ub.active = true
        AND c.coordenador_id IS NOT NULL
        AND c.coordenador_id != COALESCE(auth.uid(), '00000000-0000-0000-0000-000000000000'::uuid)
    LOOP
      INSERT INTO notifications (user_id, type, title, message, document_type, document_id)
      VALUES (
        coordinator_record.coordenador_id,
        'paee_atualizado',
        'PAEE atualizado',
        'O PAEE do estudante ' || COALESCE(v_student_name, 'sem nome') || ' foi atualizado.',
        'paee',
        NEW.id
      );
    END LOOP;
    
    RETURN NEW;
  END;
  $func$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
  
  RAISE NOTICE '[STEP 3/4] ✓ notify_paee_updated() corrigida';
  
  -- ==========================================
  -- VALIDAÇÃO INLINE
  -- ==========================================
  RAISE NOTICE '[STEP 4/4] Validando funções...';
  
  -- Testar que funções existem
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'notify_pei_updated' 
    AND pronamespace = 'public'::regnamespace
  ) THEN
    RAISE EXCEPTION 'FALHA: notify_pei_updated() não encontrada após criação';
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'notify_paee_updated' 
    AND pronamespace = 'public'::regnamespace
  ) THEN
    RAISE EXCEPTION 'FALHA: notify_paee_updated() não encontrada após criação';
  END IF;
  
  RAISE NOTICE '[STEP 4/4] ✓ Funções validadas com sucesso';
  RAISE NOTICE '[FIX] ✅ Correção concluída! Testar save_pei_module_secure no Module8Form.tsx';

EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE '[ROLLBACK] ❌ Erro detectado: %', SQLERRM;
    RAISE NOTICE '[ROLLBACK] Restaurando funções antigas...';
    
    -- Restaurar funções do backup
    IF v_old_pei_func IS NOT NULL THEN
      EXECUTE v_old_pei_func;
      RAISE NOTICE '[ROLLBACK] ✓ notify_pei_updated() restaurada';
    END IF;
    
    IF v_old_paee_func IS NOT NULL THEN
      EXECUTE v_old_paee_func;
      RAISE NOTICE '[ROLLBACK] ✓ notify_paee_updated() restaurada';
    END IF;
    
    RAISE NOTICE '[ROLLBACK] Sistema restaurado ao estado anterior';
    RAISE;
END $$;