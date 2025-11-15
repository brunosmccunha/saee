import { LoadingWithProgress } from "@/components/ui/loading-with-progress";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";

export const LoadingFallback = () => {
  const [showEmergencyButton, setShowEmergencyButton] = useState(false);

  useEffect(() => {
    // Mostrar botão de emergência após 10 segundos
    const timer = setTimeout(() => {
      setShowEmergencyButton(true);
    }, 10000);

    return () => clearTimeout(timer);
  }, []);

  const handleEmergencyExit = () => {
    console.warn('🚨 [LoadingFallback] Botão de emergência acionado - limpando tudo');
    
    // Limpar TUDO
    localStorage.clear();
    sessionStorage.clear();
    
    // Redirecionar para login
    window.location.href = '/login';
  };

  return (
    <div className="relative">
      <LoadingWithProgress message="Carregando sistema" />
      
      {showEmergencyButton && (
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-50">
          <Button
            onClick={handleEmergencyExit}
            variant="destructive"
            size="lg"
            className="shadow-lg animate-pulse"
          >
            🚨 Sair do Carregamento
          </Button>
        </div>
      )}
    </div>
  );
};
