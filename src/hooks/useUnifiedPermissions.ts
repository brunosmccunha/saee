import React from 'react';
import { PermissionType } from '@/types/permissionGroups';
import { useUserPermissions } from './useUserPermissions';
import { useAdministracaoGeralAdmin } from './permissionGroups/useAdministracaoGeralAdmin';

/**
 * Hook unificado de permissões que implementa a regra fundamental:
 * 
 * ✅ MEMBROS DA ADMINISTRAÇÃO GERAL TÊM ACESSO TOTAL A TUDO
 * 
 * Use este hook em TODOS os componentes ao invés de useUserPermissions().
 * Ele automaticamente retorna true para todas as verificações de permissão
 * se o usuário pertencer ao grupo "Administração Geral".
 * 
 * @example
 * ```tsx
 * const { hasPermission, isAdministracaoGeral } = useUnifiedPermissions();
 * 
 * if (hasPermission('delete_user')) {
 *   // Permitido se: tem a permissão OU é da Administração Geral
 * }
 * ```
 */
export const useUnifiedPermissions = () => {
  const { isAdmin: isAdministracaoGeral, loading: loadingAdmin } = useAdministracaoGeralAdmin();
  const { 
    hasPermission: baseHasPermission, 
    hasAnyPermission: baseHasAnyPermission,
    permissions,
    loading: loadingPerms 
  } = useUserPermissions();

  // ✅ TIMEOUT DE SEGURANÇA: Forçar loading=false após 10s
  const [timeoutReached, setTimeoutReached] = React.useState(false);
  
  React.useEffect(() => {
    if (loadingAdmin || loadingPerms) {
      const timer = setTimeout(() => {
        console.warn('⚠️ [UnifiedPermissions] TIMEOUT 10s - forçando loading=false');
        setTimeoutReached(true);
      }, 10000);
      return () => clearTimeout(timer);
    } else {
      setTimeoutReached(false);
    }
  }, [loadingAdmin, loadingPerms]);

  /**
   * Verifica se o usuário tem uma permissão específica.
   * Retorna TRUE automaticamente para membros da Administração Geral.
   * IMPORTANTE: Retorna FALSE durante loading para evitar renderização prematura.
   */
  const hasPermission = (permission: PermissionType): boolean => {
    const isLoading = (loadingAdmin || loadingPerms) && !timeoutReached;
    
    if (isLoading) {
      console.log('⏳ [UnifiedPermissions] Loading ativo - aguardando permissões...');
      return false;
    }
    
    if (timeoutReached) {
      console.warn('⚠️ [UnifiedPermissions] Timeout atingido - usando permissões base');
    }
    
    if (isAdministracaoGeral) {
      console.log('🔓 [UnifiedPermissions] Administração Geral - Acesso total concedido');
      return true;
    }
    return baseHasPermission(permission);
  };

  /**
   * Verifica se o usuário tem pelo menos uma das permissões listadas.
   * Retorna TRUE automaticamente para membros da Administração Geral.
   * IMPORTANTE: Retorna FALSE durante loading para evitar renderização prematura.
   */
  const hasAnyPermission = (permissionList: PermissionType[]): boolean => {
    const isLoading = (loadingAdmin || loadingPerms) && !timeoutReached;
    
    if (isLoading) {
      console.log('⏳ [UnifiedPermissions] Loading ativo - aguardando permissões...');
      return false;
    }
    
    if (timeoutReached) {
      console.warn('⚠️ [UnifiedPermissions] Timeout atingido - usando permissões base');
    }
    
    if (isAdministracaoGeral) {
      console.log('🔓 [UnifiedPermissions] Administração Geral - Acesso total concedido');
      return true;
    }
    return baseHasAnyPermission(permissionList);
  };

  return {
    permissions,
    loading: (loadingAdmin || loadingPerms) && !timeoutReached,
    hasPermission,
    hasAnyPermission,
    isAdministracaoGeral
  };
};
