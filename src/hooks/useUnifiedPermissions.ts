import { PermissionType } from '@/types/permissionGroups';
import { useConsolidatedPermissions } from './useConsolidatedPermissions';

/**
 * ✅ HOOK UNIFICADO DE PERMISSÕES (REFATORADO)
 * 
 * Agora usa useConsolidatedPermissions internamente para melhor performance.
 * 
 * REGRA FUNDAMENTAL:
 * ✅ MEMBROS DA ADMINISTRAÇÃO GERAL TÊM ACESSO TOTAL A TUDO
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
  const { 
    hasPermission, 
    hasAnyPermission, 
    permissions,
    isAdministracaoGeral,
    isSystemAdmin,
    loading 
  } = useConsolidatedPermissions();

  return {
    permissions,
    loading,
    hasPermission,
    hasAnyPermission,
    isAdministracaoGeral,
    isSystemAdmin
  };
};
