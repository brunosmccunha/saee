import { useState, useEffect } from 'react';

interface UseProgressiveLoadingProps {
  onTimeout?: () => void;
}

export const useProgressiveLoading = ({ onTimeout }: UseProgressiveLoadingProps = {}) => {
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("Carregando dados...");
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const startTime = Date.now();
    
    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000; // segundos
      
      setProgress(prev => {
        if (prev >= 95) return 95; // Never go above 95% automatically
        
        // Progressive speed: fast -> medium -> slow
        let increment = 0;
        if (prev < 60) {
          increment = 2; // Fast: 0-60% in ~3s
        } else if (prev < 85) {
          increment = 0.5; // Medium: 60-85% in ~5s
        } else {
          increment = 0.2; // Slow: 85-95% in ~12s
        }
        
        return Math.min(95, prev + increment);
      });
      
      // Update message based on elapsed time
      if (elapsed < 5) {
        setMessage("Carregando dados...");
      } else if (elapsed < 10) {
        setMessage("Buscando informações no servidor...");
      } else if (elapsed < 15) {
        setMessage("Isso está demorando um pouco mais que o normal...");
      } else if (elapsed < 60) {
        setMessage("Quase lá... aguarde mais um instante...");
      } else {
        // Timeout após 60 segundos
        if (!timedOut) {
          console.error('⏱️ [useProgressiveLoading] TIMEOUT após 60s');
          setTimedOut(true);
          setMessage("⚠️ O sistema travou. Use o botão de emergência abaixo para sair.");
          onTimeout?.();
        }
      }
    }, 100);

    return () => clearInterval(interval);
  }, []);

  return { progress, message };
};
