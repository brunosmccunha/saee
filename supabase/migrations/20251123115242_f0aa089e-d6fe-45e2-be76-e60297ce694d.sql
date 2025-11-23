-- Corrige função user_can_edit_pei para permitir Administração Geral editar PEIs de qualquer grupo
-- Mantém isolamento entre grupos para outros perfis

CREATE OR REPLACE FUNCTION public.user_can_edit_pei(pei_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;
  
  RETURN EXISTS (
    SELECT 1
    FROM peis pei
    WHERE pei.id = pei_uuid
    AND (
      -- System admin tem acesso total
      is_system_admin(v_user_id)
      OR
      -- Administração Geral tem acesso global a todos os PEIs
      -- Outros admins/CLAI são restritos ao seu grupo
      EXISTS (
        SELECT 1
        FROM paees pa
        JOIN user_profiles up ON up.user_id = v_user_id
        JOIN profiles p ON p.id = up.profile_id
        JOIN groups g ON g.id = p.group_id
        WHERE pa.id = pei.paee_id
          AND (
            -- Administração Geral tem acesso global
            g.name = 'Administração Geral'
            OR
            -- Outros admins/CLAI apenas do mesmo grupo
            (p.group_id = pa.group_id AND p.name IN ('Administradores', 'CLAI'))
          )
      )
      OR
      -- Coordenadores de curso podem editar PEIs do seu curso
      EXISTS (
        SELECT 1
        FROM courses c
        WHERE c.id = pei.course_id
          AND c.coordenador_id = v_user_id
      )
    )
  );
END;
$$;