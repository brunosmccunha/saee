-- Função para recuperar usuários deletados de auth.users
-- Permite inserir direto em auth.users com ID customizado

CREATE OR REPLACE FUNCTION public.recover_deleted_auth_user(
  p_user_id UUID,
  p_email TEXT,
  p_temp_password TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'auth'
AS $$
DECLARE
  v_encrypted_password TEXT;
  v_result JSONB;
BEGIN
  -- Verificar se usuário existe na tabela users
  IF NOT EXISTS (SELECT 1 FROM public.users WHERE id = p_user_id) THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Usuário não encontrado na tabela users'
    );
  END IF;
  
  -- Verificar se já existe em auth.users
  IF EXISTS (SELECT 1 FROM auth.users WHERE id = p_user_id) THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Usuário já existe em auth.users'
    );
  END IF;
  
  -- Criptografar senha usando bcrypt
  v_encrypted_password := crypt(p_temp_password, gen_salt('bf'));
  
  -- Inserir em auth.users com ID customizado
  INSERT INTO auth.users (
    id,
    instance_id,
    email,
    encrypted_password,
    email_confirmed_at,
    created_at,
    updated_at,
    aud,
    role,
    confirmation_token,
    raw_app_meta_data,
    raw_user_meta_data
  )
  VALUES (
    p_user_id,
    '00000000-0000-0000-0000-000000000000',
    p_email,
    v_encrypted_password,
    NOW(),
    NOW(),
    NOW(),
    'authenticated',
    'authenticated',
    '',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{}'::jsonb
  );
  
  -- Atualizar flags na tabela users
  UPDATE public.users
  SET 
    force_password_change = true,
    last_password_reset = NOW()
  WHERE id = p_user_id;
  
  -- Registrar em audit_logs
  INSERT INTO public.audit_logs (
    table_name,
    record_id,
    action,
    new_data,
    user_email
  )
  VALUES (
    'auth.users',
    p_user_id,
    'RECOVER',
    jsonb_build_object(
      'user_id', p_user_id,
      'email', p_email,
      'recovered_at', NOW()
    ),
    'system-recovery'
  );
  
  RETURN jsonb_build_object(
    'success', true,
    'user_id', p_user_id,
    'email', p_email,
    'recovered_at', NOW()
  );
  
EXCEPTION WHEN OTHERS THEN
  RETURN jsonb_build_object(
    'success', false,
    'error', SQLERRM
  );
END;
$$;

-- Função para detectar usuários dessincronizados
CREATE OR REPLACE FUNCTION public.get_desynchronized_users()
RETURNS TABLE (
  user_id UUID,
  name TEXT,
  email TEXT,
  type TEXT,
  identifier TEXT,
  created_at TIMESTAMPTZ
)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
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
$$;