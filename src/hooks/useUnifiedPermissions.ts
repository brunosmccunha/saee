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

  /**
   * Verifica se o usuário tem uma permissão específica.
   * Retorna TRUE automaticamente para membros da Administração Geral.
   * Durante loading, retorna FALSE para segurança.
   */
  const hasPermission = (permission: PermissionType): boolean => {
    const isLoading = loadingAdmin || loadingPerms;
    
    // Durante loading, retornar false (seguro)
    if (isLoading) return false;
    
    // Admin geral tem acesso total
    if (isAdministracaoGeral) return true;
    
    return baseHasPermission(permission);
  };

  /**
   * Verifica se o usuário tem pelo menos uma das permissões listadas.
   * Retorna TRUE automaticamente para membros da Administração Geral.
   * Durante loading, retorna FALSE para segurança.
   */
  const hasAnyPermission = (permissionList: PermissionType[]): boolean => {
    const isLoading = loadingAdmin || loadingPerms;
    
    // Durante loading, retornar false (seguro)
    if (isLoading) return false;
    
    // Admin geral tem acesso total
    if (isAdministracaoGeral) return true;
    
    return baseHasAnyPermission(permissionList);
  };

  return {
    permissions,
    loading: loadingAdmin || loadingPerms, // Confiar nos timeouts dos hooks filhos
    hasPermission,
    hasAnyPermission,
    isAdministracaoGeral
  };
};
