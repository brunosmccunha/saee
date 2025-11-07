-- FASE 1.2: Atualizar perfis Responsáveis para usar guardian type e criar índice
UPDATE profiles
SET profile_type = 'guardian'
WHERE name = 'Responsáveis' 
  AND profile_type = 'student';

CREATE INDEX IF NOT EXISTS idx_profiles_guardian ON profiles(profile_type) WHERE profile_type = 'guardian';