import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

export const useAdministracaoGeralAdmin = () => {
  const [timeoutReached, setTimeoutReached] = useState(false);

  const { data: isAdmin = false, isLoading: loading } = useQuery({
    queryKey: ['is-administracao-geral-admin'],
    queryFn: async () => {
      const startTime = Date.now();
      console.log('🔍 [useAdministracaoGeralAdmin] Verificando admin...');
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user?.email) {
        console.log('⚠️ [useAdministracaoGeralAdmin] Sem email');
        return false;
      }

      const { data, error } = await supabase.rpc('is_administracao_geral_admin', {
        user_email: user.email
      });

      if (error) {
        console.error(`❌ [useAdministracaoGeralAdmin] Erro após ${Date.now() - startTime}ms:`, error);
        return false;
      }

      console.log(`✅ [useAdministracaoGeralAdmin] Resultado em ${Date.now() - startTime}ms:`, data);
      return data || false;
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    retry: 1,
    retryDelay: 1000
  });

  // Timeout de segurança
  useEffect(() => {
    if (loading) {
      const timer = setTimeout(() => {
        console.warn('⚠️ [useAdministracaoGeralAdmin] TIMEOUT 5s - forçando loading=false');
        setTimeoutReached(true);
      }, 5000);
      return () => clearTimeout(timer);
    } else {
      setTimeoutReached(false);
    }
  }, [loading]);

  return { 
    isAdmin, 
    loading: loading && !timeoutReached 
  };
};
