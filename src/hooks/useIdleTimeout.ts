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
  
  // Refs para armazenar callbacks e evitar closures stale
  const onIdleRef = useRef(onIdle);
  const onWarningRef = useRef(onWarning);
  const onActivityRef = useRef(onActivity);

  const timeoutMs = timeoutMinutes * 60 * 1000;
  const warningMs = warningMinutes * 60 * 1000;
  
  // Atualizar refs quando callbacks mudarem
  useEffect(() => {
    onIdleRef.current = onIdle;
    onWarningRef.current = onWarning;
    onActivityRef.current = onActivity;
  }, [onIdle, onWarning, onActivity]);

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
    const now = new Date();
    const timestamp = now.toLocaleTimeString('pt-BR');
    console.log(`🔄 [IdleTimeout] Resetando timer de inatividade às ${timestamp}`);
    clearTimeouts();
    setIsWarning(false);
    
    if (onActivityRef.current) {
      onActivityRef.current();
    }

    // Configurar aviso antes do timeout
    const warningTime = timeoutMs - warningMs;
    const warningInMinutes = (warningTime / 1000 / 60).toFixed(1);
    const warningAt = new Date(Date.now() + warningTime);
    console.log(`⏰ [IdleTimeout] Configurando aviso para ${warningMinutes} min antes do timeout (em ${warningInMinutes} min)`);
    console.log(`  → Aviso aparecerá em: ${warningAt.toLocaleTimeString('pt-BR')}`);
    
    warningTimeoutIdRef.current = setTimeout(() => {
      const alertTime = new Date().toLocaleTimeString('pt-BR');
      console.log(`⚠️ [IdleTimeout] AVISO DISPARADO às ${alertTime}: 2 minutos para logout automático`);
      setIsWarning(true);
      if (onWarningRef.current) {
        console.log('📢 [IdleTimeout] Chamando callback onWarning');
        onWarningRef.current();
      }
    }, warningTime);

    // Configurar logout por inatividade
    const logoutAt = new Date(Date.now() + timeoutMs);
    console.log(`⏰ [IdleTimeout] Configurando logout para daqui a ${timeoutMinutes} min (${timeoutMs}ms)`);
    console.log(`  → Logout ocorrerá em: ${logoutAt.toLocaleTimeString('pt-BR')}`);
    timeoutIdRef.current = setTimeout(() => {
      const logoutTime = new Date().toLocaleTimeString('pt-BR');
      console.log(`🚪 [IdleTimeout] TIMEOUT DISPARADO às ${logoutTime}: Executando logout por inatividade`);
      console.log('📢 [IdleTimeout] Chamando callback onIdle');
      onIdleRef.current();
    }, timeoutMs);
  }, [timeoutMs, warningMs, clearTimeouts, timeoutMinutes, warningMinutes]);

  useEffect(() => {
    console.log('🎬 [IdleTimeout] Inicializando sistema de timeout por inatividade');
    
    const events = [
      'mousedown',    // Clique/toque do mouse
      'keydown',      // Tecla pressionada (digitação)
      'scroll',       // Scroll na página
      'touchstart',   // Toque inicial em dispositivos móveis
      'click',        // Clique completo (mousedown + mouseup)
      // 'mousemove', // ❌ REMOVIDO - não considerar movimento do mouse como atividade
      'focus',        // Detectar quando usuário volta à janela
      'touchmove',    // Movimento em dispositivos móveis (arrastar)
      'wheel'         // Scroll com mouse wheel
    ];

    const handleActivity = (event: Event) => {
      const timestamp = new Date().toLocaleTimeString('pt-BR');
      console.log(`👆 [IdleTimeout] Atividade detectada: ${event.type} às ${timestamp}`);
      resetTimer();
    };
    
    // Detectar quando usuário volta à aba
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        const timestamp = new Date().toLocaleTimeString('pt-BR');
        console.log(`👁️ [IdleTimeout] Usuário voltou à aba às ${timestamp}`);
        resetTimer();
      }
    };

    // Detectar navegação entre páginas (evento customizado)
    const handleNavigation = () => {
      const timestamp = new Date().toLocaleTimeString('pt-BR');
      console.log(`🧭 [IdleTimeout] Navegação detectada às ${timestamp}`);
      resetTimer();
    };

    // Detectar abertura de diálogos (evento customizado)
    const handleDialogOpened = () => {
      const timestamp = new Date().toLocaleTimeString('pt-BR');
      console.log(`📋 [IdleTimeout] Diálogo aberto às ${timestamp}`);
      resetTimer();
    };

    // Adicionar listeners para detectar atividade
    events.forEach(event => {
      window.addEventListener(event, handleActivity, { passive: true });
    });
    
    // Listener para mudança de visibilidade da aba
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Listeners para eventos customizados
    window.addEventListener('app-navigation', handleNavigation);
    window.addEventListener('app-dialog-opened', handleDialogOpened);

    // Observer para detectar abertura de diálogos do Radix UI
    const dialogObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) {
            // Detectar elementos de diálogo do Radix UI
            if (
              node.hasAttribute('data-state') || 
              node.getAttribute('role') === 'dialog' ||
              node.getAttribute('role') === 'alertdialog'
            ) {
              const timestamp = new Date().toLocaleTimeString('pt-BR');
              console.log(`📋 [IdleTimeout] Diálogo aberto (via MutationObserver) às ${timestamp}`);
              resetTimer();
            }
          }
        });
      });
    });
    
    // Observar mudanças no body para detectar diálogos
    dialogObserver.observe(document.body, {
      childList: true,
      subtree: true
    });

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
      window.removeEventListener('app-navigation', handleNavigation);
      window.removeEventListener('app-dialog-opened', handleDialogOpened);
      dialogObserver.disconnect();
    };
  }, [resetTimer, clearTimeouts]);

  return {
    isWarning,
    resetTimer,
    clearTimeouts
  };
};
