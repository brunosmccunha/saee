import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { PermissionType } from '@/types/permissionGroups';
import { useQuery, useQueryClient } from '@tanstack/react-query';

export const useUserPermissions = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [timeoutLoading, setTimeoutLoading] = useState(false);

  // ✅ FASE 2: Removido prefetch - React Query já gerencia cache automaticamente

  const { data: permissions = [], isLoading: loading } = useQuery({
    queryKey: ['user-permissions', user?.email],
    queryFn: async () => {
      const startTime = Date.now();
      console.log('🔐 [useUserPermissions] Iniciando busca de permissões para:', user?.email);
      
      if (!user?.email) {
        console.log('⚠️ [useUserPermissions] Sem email de usuário');
        return [];
      }

      try {
        // ✅ TIMEOUT: Permissões são críticas, então timeout de 8s
        const queryPromise = supabase.rpc('get_user_permissions', {
          _user_email: user.email
        });
        
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Query timeout após 8s - servidor Supabase lento')), 8000)
        );

        console.log('⏱️ [useUserPermissions] Executando query com timeout de 8s...');
        const { data, error } = await Promise.race([queryPromise, timeoutPromise]) as any;

        if (error) {
          console.error(`❌ [useUserPermissions] Erro após ${Date.now() - startTime}ms:`, error);
          return [];
        }

        const perms = (data || []).map((r: any) => r.permission as PermissionType);
        console.log(`✅ [useUserPermissions] Permissões carregadas em ${Date.now() - startTime}ms para ${user.email}:`, perms);
        return perms;
      } catch (error) {
        console.error(`❌ [useUserPermissions] Exceção após ${Date.now() - startTime}ms:`, error);
        return [];
      }
    },
    enabled: !!user?.email,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    // ✅ CORREÇÃO: Evitar requisições duplicadas em hard refresh
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: true,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 5000)
  });

  // ✅ FASE 5: Reduzir timeout de 5s para 3s
  useEffect(() => {
    if (loading) {
      const timer = setTimeout(() => {
        console.warn('⏱️ [useUserPermissions] TIMEOUT 3s - forçando loading=false');
        setTimeoutLoading(true);
      }, 3000); // Reduzido de 5000 para 3000
      return () => clearTimeout(timer);
    } else {
      setTimeoutLoading(false);
    }
  }, [loading]);

  const hasPermission = (permission: PermissionType): boolean => {
    return permissions.includes(permission);
  };

  const hasAnyPermission = (permissionList: PermissionType[]): boolean => {
    return permissionList.some(p => permissions.includes(p));
  };

  return {
    permissions,
    loading: loading && !timeoutLoading, // Forçar false após 5s
    hasPermission,
    hasAnyPermission
  };
};
