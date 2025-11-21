import { useUnifiedPermissions } from '../useUnifiedPermissions';

/**
 * @deprecated Use useUnifiedPermissions().isAdministracaoGeral ao invés disso
 * Este hook será removido em versões futuras
 * 
 * Mantido apenas por compatibilidade durante a transição
 */
export const useAdministracaoGeralAdmin = () => {
  const { isAdministracaoGeral, loading } = useUnifiedPermissions();
  
  return { 
    isAdmin: isAdministracaoGeral, 
    loading 
  };
};
