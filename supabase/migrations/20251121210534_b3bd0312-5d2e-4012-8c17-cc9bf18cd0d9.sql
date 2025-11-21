-- Corrigir a função array_equals_unordered para tratar arrays vazios corretamente
CREATE OR REPLACE FUNCTION array_equals_unordered(arr1 text[], arr2 text[])
RETURNS boolean
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    -- Caso 1: Ambos são NULL
    WHEN arr1 IS NULL AND arr2 IS NULL THEN true
    -- Caso 2: Um é NULL e o outro não
    WHEN arr1 IS NULL OR arr2 IS NULL THEN false
    -- Caso 3: Comparar tamanhos primeiro (otimização)
    WHEN array_length(arr1, 1) IS DISTINCT FROM array_length(arr2, 1) THEN false
    -- Caso 4: Ambos vazios (array_length retorna NULL para arrays vazios)
    WHEN array_length(arr1, 1) IS NULL AND array_length(arr2, 1) IS NULL THEN true
    -- Caso 5: Comparar elementos ordenados
    ELSE (
      SELECT array_agg(x ORDER BY x) FROM unnest(arr1) x
    ) = (
      SELECT array_agg(x ORDER BY x) FROM unnest(arr2) x
    )
  END;
$$;