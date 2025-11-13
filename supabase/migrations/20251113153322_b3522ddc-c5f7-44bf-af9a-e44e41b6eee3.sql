-- Função para recuperar usuários deletados do auth.users
-- Insere diretamente no auth.users com ID customizado (do users table)
CREATE OR REPLACE FUNCTION public.recover_deleted_auth_user(
  p_user_id UUID,
  p_email TEXT,
  p_temp_password TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_encrypted_password TEXT;
  v_user_exists BOOLEAN;
  v_email_exists BOOLEAN;
BEGIN
  -- Verifica se usuário já existe em auth.users
  SELECT EXISTS(
    SELECT 1 FROM auth.users WHERE id = p_user_id
  ) INTO v_user_exists;
  
  IF v_user_exists THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Usuário já existe em auth.users'
    );
  END IF;

  -- Verifica se usuário existe em public.users
  SELECT EXISTS(
    SELECT 1 FROM public.users WHERE id = p_user_id AND email = p_email
  ) INTO v_email_exists;
  
  IF NOT v_email_exists THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Usuário não encontrado em public.users'
    );
  END IF;

  -- Encripta a senha temporária usando crypt do pgcrypto
  v_encrypted_password := crypt(p_temp_password, gen_salt('bf'));

  -- Insere usuário diretamente em auth.users
  INSERT INTO auth.users (
    id,
    instance_id,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    aud,
    role,
    created_at,
    updated_at,
    confirmation_token,
    email_change,
    email_change_token_new,
    recovery_token
  ) VALUES (
    p_user_id,
    '00000000-0000-0000-0000-000000000000',
    p_email,
    v_encrypted_password,
    NOW(), -- Email já confirmado
    '{"provider":"email","providers":["email"]}',
    '{}',
    'authenticated',
    'authenticated',
    NOW(),
    NOW(),
    '',
    '',
    '',
    ''
  );

  -- Atualiza flags na tabela users
  UPDATE public.users
  SET 
    force_password_change = true,
    last_password_reset = NOW()
  WHERE id = p_user_id;

  -- Log de auditoria
  INSERT INTO public.audit_logs (
    user_id,
    action,
    table_name,
    record_id,
    changes
  ) VALUES (
    p_user_id,
    'USER_RECOVERED',
    'auth.users',
    p_user_id,
    jsonb_build_object(
      'email', p_email,
      'recovered_at', NOW()
    )
  );

  RETURN jsonb_build_object(
    'success', true,
    'user_id', p_user_id,
    'email', p_email
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', SQLERRM
    );
END;
$$;

-- Função para listar usuários dessincronizados
CREATE OR REPLACE FUNCTION public.get_desynchronized_users()
RETURNS TABLE (
  user_id UUID,
  name TEXT,
  email TEXT,
  type TEXT,
  identifier TEXT,
  created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    u.id as user_id,
    u.name,
    u.email,
    u.type,
    u.identifier,
    u.created_at
  FROM public.users u
  WHERE NOT EXISTS (
    SELECT 1 FROM auth.users au WHERE au.id = u.id
  )
  ORDER BY u.created_at DESC;
END;
$$;