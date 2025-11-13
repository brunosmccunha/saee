import { useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { debounce } from '@/lib/debounce';
import { validateEmail as validateEmailFormat } from '@/components/users/userUtils';

interface EmailValidationResult {
  isValid: boolean;
  error: string | null;
  isChecking: boolean;
}

export const useEmailValidation = (currentEmail?: string) => {
  const [validationState, setValidationState] = useState<EmailValidationResult>({
    isValid: true,
    error: null,
    isChecking: false,
  });

  // Cache para evitar consultas repetidas
  const cacheRef = useRef<Map<string, { isValid: boolean; error: string | null }>>(new Map());

  const checkEmailInDatabase = async (email: string): Promise<{ isDuplicate: boolean }> => {
    const { data, error } = await supabase
      .from('users')
      .select('email')
      .eq('email', email)
      .maybeSingle();

    if (error) {
      console.error('Erro ao verificar e-mail:', error);
      return { isDuplicate: false };
    }

    return { isDuplicate: !!data };
  };

  // Debounced validation para não sobrecarregar o banco
  const debouncedValidate = useCallback(
    debounce(async (email: string) => {
      // 1. Validar formato
      if (!validateEmailFormat(email)) {
        setValidationState({
          isValid: false,
          error: 'E-mail inválido. Use o formato: exemplo@dominio.com',
          isChecking: false,
        });
        cacheRef.current.set(email, {
          isValid: false,
          error: 'E-mail inválido. Use o formato: exemplo@dominio.com',
        });
        return;
      }

      // 2. Verificar se é o e-mail atual (na edição, permitir manter o mesmo)
      if (currentEmail && email.toLowerCase() === currentEmail.toLowerCase()) {
        setValidationState({
          isValid: true,
          error: null,
          isChecking: false,
        });
        return;
      }

      // 3. Verificar duplicata no banco
      setValidationState(prev => ({ ...prev, isChecking: true }));
      
      const { isDuplicate } = await checkEmailInDatabase(email);

      if (isDuplicate) {
        setValidationState({
          isValid: false,
          error: 'Este e-mail já está cadastrado no sistema',
          isChecking: false,
        });
        cacheRef.current.set(email, {
          isValid: false,
          error: 'Este e-mail já está cadastrado no sistema',
        });
      } else {
        setValidationState({
          isValid: true,
          error: null,
          isChecking: false,
        });
        cacheRef.current.set(email, {
          isValid: true,
          error: null,
        });
      }
    }, 500),
    [currentEmail]
  );

  const validateEmail = useCallback((email: string) => {
    // Limpar estado se campo estiver vazio
    if (!email || email.trim() === '') {
      setValidationState({
        isValid: false,
        error: 'O campo e-mail é obrigatório',
        isChecking: false,
      });
      return;
    }

    // Verificar cache primeiro
    const cached = cacheRef.current.get(email);
    if (cached) {
      setValidationState({
        ...cached,
        isChecking: false,
      });
      return;
    }

    // Iniciar validação com debounce
    setValidationState(prev => ({ ...prev, isChecking: true }));
    debouncedValidate(email);
  }, [debouncedValidate]);

  const clearValidation = useCallback(() => {
    setValidationState({
      isValid: true,
      error: null,
      isChecking: false,
    });
  }, []);

  return {
    ...validationState,
    validateEmail,
    clearValidation,
  };
};
