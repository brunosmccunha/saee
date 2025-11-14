import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useIsSystemAdmin = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [timeoutLoading, setTimeoutLoading] = useState(false);

  useEffect(() => {
    checkIsAdmin();
  }, []);

  // Timeout de segurança: forçar loading=false após 5s
  useEffect(() => {
    if (loading) {
      const timer = setTimeout(() => {
        console.warn('⏱️ [useIsSystemAdmin] TIMEOUT 5s - forçando loading=false');
        setTimeoutLoading(true);
        setLoading(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [loading]);

  const checkIsAdmin = async () => {
    const startTime = Date.now();
    console.log('🔐 [useIsSystemAdmin] Iniciando verificação de admin...');
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user?.email) {
        console.log('⚠️ [useIsSystemAdmin] Sem email de usuário');
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      console.log(`🔍 [useIsSystemAdmin] Verificando admin para: ${user.email}`);
      
      const { data, error } = await supabase.rpc('is_system_admin', {
        user_email: user.email
      });

      if (error) {
        console.error(`❌ [useIsSystemAdmin] Erro após ${Date.now() - startTime}ms:`, error);
        throw error;
      }
      
      console.log(`✅ [useIsSystemAdmin] Verificação concluída em ${Date.now() - startTime}ms. isAdmin:`, data);
      setIsAdmin(data || false);
    } catch (error) {
      console.error(`❌ [useIsSystemAdmin] Exceção após ${Date.now() - startTime}ms:`, error);
      setIsAdmin(false);
    } finally {
      setLoading(false);
    }
  };

  return { isAdmin, loading: loading && !timeoutLoading, checkIsAdmin };
};
