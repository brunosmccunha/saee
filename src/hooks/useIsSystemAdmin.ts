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
      console.log('📡 [useIsSystemAdmin] Buscando usuário autenticado...');
      const { data: { user } } = await supabase.auth.getUser();
      console.log(`⏱️ [useIsSystemAdmin] getUser() em ${Date.now() - startTime}ms`);
      
      if (!user?.email) {
        console.log('⚠️ [useIsSystemAdmin] Sem email de usuário');
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      console.log(`📡 [useIsSystemAdmin] Executando RPC is_system_admin para: ${user.email}`);
      const rpcStart = Date.now();
      
      const { data, error } = await supabase.rpc('is_system_admin', {
        _user_email: user.email
      });

      const rpcTime = Date.now() - rpcStart;

      if (error) {
        console.error(`❌ [useIsSystemAdmin] Erro RPC após ${rpcTime}ms:`, error);
        throw error;
      }
      
      console.log(`✅ [useIsSystemAdmin] RPC concluído em ${rpcTime}ms. isAdmin:`, data);
      console.log(`🏁 [useIsSystemAdmin] Verificação total: ${Date.now() - startTime}ms`);
      setIsAdmin(data || false);
    } catch (error) {
      console.error(`❌ [useIsSystemAdmin] Exceção após ${Date.now() - startTime}ms:`, error);
      setIsAdmin(false);
    } finally {
      const finalTime = Date.now() - startTime;
      console.log(`🏁 [useIsSystemAdmin] Finalizando após ${finalTime}ms. loading=false`);
      setLoading(false);
    }
  };

  return { isAdmin, loading: loading && !timeoutLoading, checkIsAdmin };
};
