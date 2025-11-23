-- Drop existing function
DROP FUNCTION IF EXISTS public.manage_pei_disciplines_secure(uuid, uuid[], uuid);

-- Recreate with ON CONFLICT handling
CREATE OR REPLACE FUNCTION public.manage_pei_disciplines_secure(
  p_pei_id uuid,
  p_discipline_ids uuid[],
  p_created_by uuid
)
RETURNS TABLE (
  id uuid,
  pei_id uuid,
  discipline_id uuid,
  needs_adaptation boolean,
  created_by uuid,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_discipline_id uuid;
  v_result record;
BEGIN
  -- Validate permission using existing helper function
  IF NOT public.user_can_edit_pei(p_created_by, p_pei_id) THEN
    RAISE EXCEPTION 'User does not have permission to edit this PEI';
  END IF;

  -- Insert new disciplines with ON CONFLICT protection
  FOREACH v_discipline_id IN ARRAY p_discipline_ids
  LOOP
    INSERT INTO public.pei_disciplines (
      pei_id,
      discipline_id,
      needs_adaptation,
      created_by
    )
    VALUES (
      p_pei_id,
      v_discipline_id,
      true,
      p_created_by
    )
    ON CONFLICT (pei_id, discipline_id) DO NOTHING
    RETURNING 
      pei_disciplines.id,
      pei_disciplines.pei_id,
      pei_disciplines.discipline_id,
      pei_disciplines.needs_adaptation,
      pei_disciplines.created_by,
      pei_disciplines.created_at
    INTO v_result;

    -- Only return if a new row was inserted
    IF v_result.id IS NOT NULL THEN
      id := v_result.id;
      pei_id := v_result.pei_id;
      discipline_id := v_result.discipline_id;
      needs_adaptation := v_result.needs_adaptation;
      created_by := v_result.created_by;
      created_at := v_result.created_at;
      RETURN NEXT;
    END IF;
  END LOOP;

  RETURN;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.manage_pei_disciplines_secure(uuid, uuid[], uuid) TO authenticated;