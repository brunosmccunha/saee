import { useEffect, useRef, useState, useCallback } from 'react';

interface UseIdleTimeoutOptions {
  timeoutMinutes: number;
  warningMinutes?: number;
  onIdle: () => void;
  onWarning?: () => void;
  onActivity?: () => void;
}

export const useIdleTimeout = ({
  timeoutMinutes,
  warningMinutes = 2,
  onIdle,
  onWarning,
  onActivity
}: UseIdleTimeoutOptions) => {
  const [isWarning, setIsWarning] = useState(false);
  const timeoutIdRef = useRef<NodeJS.Timeout | null>(null);
  const warningTimeoutIdRef = useRef<NodeJS.Timeout | null>(null);

  const timeoutMs = timeoutMinutes * 60 * 1000;
  const warningMs = warningMinutes * 60 * 1000;

  const clearTimeouts = useCallback(() => {
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
      timeoutIdRef.current = null;
    }
    if (warningTimeoutIdRef.current) {
      clearTimeout(warningTimeoutIdRef.current);
      warningTimeoutIdRef.current = null;
    }
  }, []);

  const resetTimer = useCallback(() => {
    console.log('🔄 [IdleTimeout] Resetando timer de inatividade');
    clearTimeouts();
    setIsWarning(false);
    
    if (onActivity) {
      onActivity();
    }

    // Configurar aviso antes do timeout
    const warningTime = timeoutMs - warningMs;
    console.log(`⏰ [IdleTimeout] Configurando aviso para daqui a ${warningMs} min (${warningTime}ms)`);
    
    warningTimeoutIdRef.current = setTimeout(() => {
      console.log('⚠️ [IdleTimeout] AVISO: 2 minutos para logout automático');
      setIsWarning(true);
      if (onWarning) {
        onWarning();
      }
    }, warningTime);

    // Configurar logout por inatividade
    console.log(`⏰ [IdleTimeout] Configurando logout para daqui a ${timeoutMinutes} min (${timeoutMs}ms)`);
    timeoutIdRef.current = setTimeout(() => {
      console.log('🚪 [IdleTimeout] TIMEOUT: Executando logout por inatividade');
      onIdle();
    }, timeoutMs);
  }, [timeoutMs, warningMs, onIdle, onWarning, onActivity, clearTimeouts, timeoutMinutes]);

  useEffect(() => {
    console.log('🎬 [IdleTimeout] Inicializando sistema de timeout por inatividade');
    
    const events = [
      'mousedown', 
      'keydown', 
      'scroll', 
      'touchstart', 
      'click', 
      'mousemove',
      'focus',        // Detectar quando usuário volta à janela
      'touchmove',    // Detectar movimento em dispositivos móveis
      'wheel'         // Detectar scroll com mouse wheel
    ];

    const handleActivity = (event: Event) => {
      console.log(`👆 [IdleTimeout] Atividade detectada: ${event.type}`);
      resetTimer();
    };
    
    // Detectar quando usuário volta à aba
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        console.log('👁️ [IdleTimeout] Usuário voltou à aba');
        resetTimer();
      }
    };

    // Adicionar listeners para detectar atividade
    events.forEach(event => {
      window.addEventListener(event, handleActivity, { passive: true });
    });
    
    // Listener para mudança de visibilidade da aba
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Iniciar timer
    console.log('▶️ [IdleTimeout] Iniciando timer inicial');
    resetTimer();

    // Cleanup
    return () => {
      console.log('🛑 [IdleTimeout] Limpando listeners e timers');
      clearTimeouts();
      events.forEach(event => {
        window.removeEventListener(event, handleActivity);
      });
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [resetTimer, clearTimeouts]);

  return {
    isWarning,
    resetTimer,
    clearTimeouts
  };
};
