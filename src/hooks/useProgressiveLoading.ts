import { useState, useEffect } from 'react';

export const useProgressiveLoading = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 95) return 95; // Para em 95%
        
        let increment = 0;
        if (prev < 60) {
          increment = 3;
        } else if (prev < 85) {
          increment = 1;
        } else {
          increment = 0.5;
        }
        
        return Math.min(95, prev + increment);
      });
    }, 100);

    return () => clearInterval(interval);
  }, []);

  return { progress, message: "Carregando..." };
};
