import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { PermissionType } from '@/types/permissionGroups';
import { useQuery, useQueryClient } from '@tanstack/react-query';

export const useUserPermissions = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [timeoutLoading, setTimeoutLoading] = useState(false);

  // ✅ CORREÇÃO: Prefetch permissões para ter cache pronto em hard refresh
  useEffect(() => {
    if (user?.email) {
      queryClient.prefetchQuery({
        queryKey: ['user-permissions', user.email],
        queryFn: async () => {
          const { data } = await supabase.rpc('get_user_permissions', {
            _user_email: user.email
          });
          return (data || []).map((r: any) => r.permission as PermissionType);
        }
      });
    }
  }, [user?.email, queryClient]);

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
        const { data, error } = await supabase.rpc('get_user_permissions', {
          _user_email: user.email
        });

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

  // Timeout de segurança: forçar loading=false após 5s
  useEffect(() => {
    if (loading) {
      const timer = setTimeout(() => {
        console.warn('⏱️ [useUserPermissions] TIMEOUT 5s - forçando loading=false');
        setTimeoutLoading(true);
      }, 5000);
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
