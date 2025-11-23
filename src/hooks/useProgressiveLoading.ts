import { useState, useEffect } from 'react';

/**
 * @deprecated Este hook não é mais usado como bloqueador global.
 * Mantido apenas para casos pontuais de operações pesadas.
 */
export const useProgressiveLoading = () => {
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("Processando...");

  useEffect(() => {
    const startTime = Date.now();
    
    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      
      setProgress(prev => {
        if (prev >= 90) return 90;
        
        let increment = 0;
        if (prev < 50) {
          increment = 3;
        } else if (prev < 75) {
          increment = 1;
        } else {
          increment = 0.3;
        }
        
        return Math.min(90, prev + increment);
      });
      
      if (elapsed < 3) {
        setMessage("Processando...");
      } else if (elapsed < 8) {
        setMessage("Aguarde um momento...");
      } else {
        setMessage("Finalizando...");
      }
    }, 100);

    return () => clearInterval(interval);
  }, []);

  return { progress, message };
};
