-- Habilitar extensão unaccent para buscas sem acentos
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Habilitar extensão pg_trgm para trigram matching (melhora busca parcial)
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Criar função helper para busca insensível a acentos e maiúsculas
CREATE OR REPLACE FUNCTION f_unaccent(text)
RETURNS text
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
STRICT
AS $$
  SELECT unaccent('unaccent', $1)
$$;

-- Criar índice GIN para otimizar buscas por nome
CREATE INDEX IF NOT EXISTS idx_users_name_unaccent 
ON users 
USING gin (f_unaccent(lower(name)) gin_trgm_ops);

-- Função RPC para busca insensível a acentos
CREATE OR REPLACE FUNCTION search_users_by_name(search_term text)
RETURNS SETOF users
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT *
  FROM users
  WHERE f_unaccent(lower(name)) ILIKE f_unaccent(lower('%' || search_term || '%'))
  ORDER BY name
  LIMIT 10
$$;