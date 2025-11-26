-- Remover trigger obsoleto que tenta acessar coluna 'code' inexistente
DROP TRIGGER IF EXISTS hash_code_on_insert ON public.activation_codes;

-- Remover função trigger não mais utilizada
DROP FUNCTION IF EXISTS public.trigger_hash_code_on_insert();