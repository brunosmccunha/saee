import { useEffect } from 'react';

export const usePerformanceMonitor = () => {
  useEffect(() => {
    // Verificar se PerformanceObserver está disponível
    if (typeof PerformanceObserver === 'undefined') {
      console.warn('⚠️ [Performance] PerformanceObserver não disponível neste navegador');
      return;
    }

    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        // Alertar apenas para operações realmente lentas (> 3 segundos)
        if (entry.duration > 3000) {
          console.warn('⚠️ [Performance] Operação lenta detectada:', {
            name: entry.name,
            duration: `${(entry.duration / 1000).toFixed(2)}s`,
            type: entry.entryType,
            timestamp: new Date().toISOString()
          });
        }
      }
    });

    try {
      observer.observe({ entryTypes: ['measure', 'navigation', 'resource'] });
    } catch (error) {
      console.warn('⚠️ [Performance] Erro ao inicializar observer:', error);
    }

    return () => observer.disconnect();
  }, []);
};
