import { useState, useEffect } from 'react';

export const useProgressiveLoading = () => {
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("Carregando dados...");

  useEffect(() => {
    const startTime = Date.now();
    
    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      
      setProgress(prev => {
        if (prev >= 95) return 95;
        
        let increment = 0;
        if (prev < 60) {
          increment = 2;
        } else if (prev < 85) {
          increment = 0.5;
        } else {
          increment = 0.2;
        }
        
        return Math.min(95, prev + increment);
      });
      
      if (elapsed < 5) {
        setMessage("Carregando dados...");
      } else if (elapsed < 10) {
        setMessage("Buscando informações no servidor...");
      } else if (elapsed < 15) {
        setMessage("Isso está demorando um pouco mais que o normal...");
      } else {
        setMessage("Quase lá... aguarde mais um instante...");
      }
    }, 100);

    return () => clearInterval(interval);
  }, []);

  return { progress, message };
};
