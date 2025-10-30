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
    clearTimeouts();
    setIsWarning(false);
    
    if (onActivity) {
      onActivity();
    }

    // Configurar aviso antes do timeout
    warningTimeoutIdRef.current = setTimeout(() => {
      setIsWarning(true);
      if (onWarning) {
        onWarning();
      }
    }, timeoutMs - warningMs);

    // Configurar logout por inatividade
    timeoutIdRef.current = setTimeout(() => {
      onIdle();
    }, timeoutMs);
  }, [timeoutMs, warningMs, onIdle, onWarning, onActivity, clearTimeouts]);

  useEffect(() => {
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click', 'mousemove'];

    const handleActivity = () => {
      resetTimer();
    };

    // Adicionar listeners para detectar atividade
    events.forEach(event => {
      window.addEventListener(event, handleActivity);
    });

    // Iniciar timer
    resetTimer();

    // Cleanup
    return () => {
      clearTimeouts();
      events.forEach(event => {
        window.removeEventListener(event, handleActivity);
      });
    };
  }, [resetTimer, clearTimeouts]);

  return {
    isWarning,
    resetTimer,
    clearTimeouts
  };
};
