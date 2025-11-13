-- Recriar usuário Bruno se ele existir em auth.users mas não em users
INSERT INTO users (
  id,
  name,
  email,
  type,
  identifier,
  force_password_change
)
SELECT 
  id,
  COALESCE(raw_user_meta_data->>'name', 'Bruno Saraiva') as name,
  email,
  'Professor' as type,
  'PROF' || substring(id::text, 1, 6) as identifier,
  false as force_password_change
FROM auth.users
WHERE email = 'bruno.saraiva@ifpb.edu.br'
AND NOT EXISTS (
  SELECT 1 FROM users WHERE email = 'bruno.saraiva@ifpb.edu.br'
);