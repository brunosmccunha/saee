
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading, forcePasswordChange } = useAuth();

  // Se ainda está carregando, mostrar um estado de carregamento
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <div className="animate-spin h-12 w-12 border-4 border-brasil-green border-t-transparent rounded-full"></div>
        <div className="text-center">
          <p className="text-lg font-medium text-brasil-green">Restaurando sua sessão...</p>
          <p className="text-sm text-muted-foreground mt-1">Aguarde alguns instantes</p>
        </div>
      </div>
    );
  }

  // Se não estiver autenticado, redireciona para login
  if (!user) {
    console.log('🔐 [ProtectedRoute] Usuário não autenticado, redirecionando para /login');
    return <Navigate to="/login" replace />;
  }

  // Se precisa trocar senha, redireciona para primeiro acesso
  if (forcePasswordChange) {
    console.log('🔐 [ProtectedRoute] Usuário precisa trocar senha, redirecionando para /primeiro-acesso');
    return <Navigate to="/primeiro-acesso" replace />;
  }

  console.log('✅ [ProtectedRoute] Acesso permitido');
  // Se estiver autenticado, renderiza os filhos
  return <>{children}</>;
};

export default ProtectedRoute;
