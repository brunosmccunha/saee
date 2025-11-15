import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const LoadingFallback = () => {
  const [seconds, setSeconds] = useState(0);
  const [showSlowWarning, setShowSlowWarning] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds(prev => prev + 1);
    }, 1000);

    const timer = setTimeout(() => {
      setShowSlowWarning(true);
    }, 15000); // 15 segundos

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, []);

  if (showSlowWarning) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background gap-4 p-4">
        <AlertCircle className="h-16 w-16 text-yellow-500" />
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-semibold text-foreground">Sistema respondendo lentamente</h2>
          <p className="text-muted-foreground">
            Carregando há {seconds} segundos...
          </p>
          <p className="text-sm text-muted-foreground max-w-md">
            O servidor Supabase pode estar sobrecarregado. Tente novamente.
          </p>
        </div>
        <Button onClick={() => window.location.reload()}>
          Recarregar Página
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="text-center space-y-4">
        <div className="relative">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <div className="animate-ping absolute top-0 left-1/2 -translate-x-1/2 rounded-full h-12 w-12 border border-primary/30"></div>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">
            {seconds > 5 ? 'Ainda carregando...' : 'Carregando dados...'}
          </p>
          <p className="text-xs text-muted-foreground">{seconds}s</p>
        </div>
      </div>
    </div>
  );
};
