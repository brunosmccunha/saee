-- Corrigir função de geração de código de ativação para 10 caracteres
CREATE OR REPLACE FUNCTION generate_unique_activation_code()
RETURNS TEXT AS $$
DECLARE
  new_code TEXT;
  code_exists BOOLEAN;
BEGIN
  LOOP
    -- Gerar código: CONV + 6 dígitos hexadecimais (10 chars total)
    new_code := 'CONV' || UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 6));
    
    -- Verificar se já existe
    SELECT EXISTS(
      SELECT 1 FROM activation_codes WHERE code = new_code
    ) INTO code_exists;
    
    EXIT WHEN NOT code_exists;
  END LOOP;
  
  RETURN new_code;
END;
$$ LANGUAGE plpgsql;