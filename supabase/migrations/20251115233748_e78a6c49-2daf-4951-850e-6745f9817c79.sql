-- Criar função de debug para testar permissões PAEE
CREATE OR REPLACE FUNCTION debug_paee_permissions(_group_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result jsonb;
  _auth_uid uuid;
BEGIN
  _auth_uid := auth.uid();
  
  SELECT jsonb_build_object(
    'auth_uid', _auth_uid,
    'group_id', _group_id,
    'group_exists', EXISTS (SELECT 1 FROM groups WHERE id = _group_id),
    'group_name', (SELECT name FROM groups WHERE id = _group_id),
    'is_system_admin', is_system_admin(_auth_uid),
    'is_group_admin', user_is_group_admin(_auth_uid, _group_id),
    'has_clai_profile', EXISTS (
      SELECT 1 FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE up.user_id = _auth_uid
        AND p.name = 'CLAI'
        AND p.group_id = _group_id
    ),
    'user_profiles', (
      SELECT jsonb_agg(jsonb_build_object(
        'profile_name', p.name,
        'group_name', g.name,
        'group_id', g.id
      ))
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN groups g ON g.id = p.group_id
      WHERE up.user_id = _auth_uid
    ),
    'can_insert', (
      is_system_admin(_auth_uid)
      OR user_is_group_admin(_auth_uid, _group_id)
      OR EXISTS (
        SELECT 1 FROM user_profiles up
        JOIN profiles p ON p.id = up.profile_id
        WHERE up.user_id = _auth_uid
          AND p.name = 'CLAI'
          AND p.group_id = _group_id
      )
    )
  ) INTO result;
  
  RETURN result;
END;
$$;