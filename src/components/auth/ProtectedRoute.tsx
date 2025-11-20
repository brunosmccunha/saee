
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading, forcePasswordChange } = useAuth();
  const [showTimeout, setShowTimeout] = React.useState(false);

  // ✅ TIMEOUT DE SEGURANÇA GLOBAL (10s)
  React.useEffect(() => {
    if (!loading) {
      setShowTimeout(false);
      return;
    }

    const timer = setTimeout(() => {
      console.error('🚨 [ProtectedRoute] TIMEOUT GLOBAL 10s - forçando renderização');
      setShowTimeout(true);
    }, 10000);

    return () => clearTimeout(timer);
  }, [loading]);

  // ✅ Se timeout atingido, mostrar erro com opção de retry
  if (showTimeout) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <div className="text-center max-w-md px-4">
          <p className="text-xl font-semibold text-destructive mb-2">
            ⚠️ Tempo limite excedido
          </p>
          <p className="text-sm text-muted-foreground mb-4">
            O carregamento está demorando mais do que o esperado. 
            Isso pode ser um problema temporário de conexão.
          </p>
          <div className="flex gap-2 justify-center">
            <button 
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              Tentar novamente
            </button>
            <button 
              onClick={() => window.location.href = '/login'}
              className="px-4 py-2 border border-input bg-background rounded-md hover:bg-accent"
            >
              Ir para Login
            </button>
          </div>
        </div>
      </div>
    );
  }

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
