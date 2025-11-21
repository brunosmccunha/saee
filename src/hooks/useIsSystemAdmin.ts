import { useUnifiedPermissions } from './useUnifiedPermissions';

/**
 * @deprecated Use useUnifiedPermissions().isSystemAdmin ao invés disso
 * Este hook será removido em versões futuras
 * 
 * Mantido apenas por compatibilidade durante a transição
 */
export const useIsSystemAdmin = () => {
  const { isSystemAdmin, loading } = useUnifiedPermissions();
  
  return {
    isAdmin: isSystemAdmin,
    loading,
    checkIsAdmin: () => Promise.resolve() // Mantido por compatibilidade
  };
};
