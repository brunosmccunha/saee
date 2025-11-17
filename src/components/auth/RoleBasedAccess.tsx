import React from 'react';
import { useUserPermissions } from '@/hooks/useUserPermissions';
import { PermissionType } from '@/types/permissionGroups';

interface RoleBasedAccessProps {
  children: React.ReactNode;
  requiredPermission?: PermissionType;
  requiredPermissions?: PermissionType[];
  requireAll?: boolean;
  fallback?: React.ReactNode;
}

export const RoleBasedAccess: React.FC<RoleBasedAccessProps> = ({
  children,
  requiredPermission,
  requiredPermissions,
  requireAll = false,
  fallback = null
}) => {
  const { hasPermission, hasAnyPermission, loading } = useUserPermissions();

  // ✅ CORREÇÃO: Mostrar fallback durante loading ao invés de null
  if (loading) return <>{fallback}</>;

  // Se nenhuma permissão foi especificada, mostrar conteúdo
  if (!requiredPermission && (!requiredPermissions || requiredPermissions.length === 0)) {
    return <>{children}</>;
  }

  // Verificar permissão única
  if (requiredPermission && !hasPermission(requiredPermission)) {
    return <>{fallback}</>;
  }

  // Verificar múltiplas permissões
  if (requiredPermissions && requiredPermissions.length > 0) {
    if (requireAll) {
      // Requer todas as permissões
      const hasAll = requiredPermissions.every(p => hasPermission(p));
      if (!hasAll) return <>{fallback}</>;
    } else {
      // Requer pelo menos uma permissão
      if (!hasAnyPermission(requiredPermissions)) {
        return <>{fallback}</>;
      }
    }
  }

  return <>{children}</>;
};
