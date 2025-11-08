import { useEffect, useRef, useState, useCallback } from 'react';

interface UseIdleTimeoutOptions {
  timeoutMinutes: number;
  warningMinutes?: number;
  onIdle: () => void;
  onWarning?: () => void;
  onActivity?: () => void;
  enabled?: boolean;
}

export const useIdleTimeout = ({
  timeoutMinutes,
  warningMinutes = 2,
  onIdle,
  onWarning,
  onActivity,
  enabled = true
}: UseIdleTimeoutOptions) => {
  const [isWarning, setIsWarning] = useState(false);
  const timeoutIdRef = useRef<NodeJS.Timeout | null>(null);
  const warningTimeoutIdRef = useRef<NodeJS.Timeout | null>(null);
  
  // Refs para armazenar callbacks e evitar closures stale
  const onIdleRef = useRef(onIdle);
  const onWarningRef = useRef(onWarning);
  const onActivityRef = useRef(onActivity);
  
  // Refs para throttle e contagem de resets
  const lastResetRef = useRef<number>(0);
  const resetCountRef = useRef(0);
  const RESET_COOLDOWN = 1000; // 1 segundo

  // Modo debug para testes (alterar para true para testar com timeout curto)
  const DEBUG_MODE = false;
  const effectiveTimeoutMinutes = DEBUG_MODE ? 1 : timeoutMinutes; // 1 min no debug
  const effectiveWarningMinutes = DEBUG_MODE ? 0.5 : warningMinutes; // 30s no debug

  const timeoutMs = effectiveTimeoutMinutes * 60 * 1000;
  const warningMs = effectiveWarningMinutes * 60 * 1000;
  
  if (DEBUG_MODE) {
    console.warn('⚠️ [IdleTimeout] MODO DEBUG ATIVO - Timeout em 1 minuto, aviso em 30 segundos');
  }
  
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
    const now = Date.now();
    
    // Evitar resets muito frequentes (throttle)
    if (now - lastResetRef.current < RESET_COOLDOWN) {
      console.log('🛡️ [IdleTimeout] Reset ignorado (cooldown ativo - menos de 1s desde último reset)');
      return;
    }
    
    lastResetRef.current = now;
    resetCountRef.current += 1;
    
    const timestamp = new Date().toLocaleTimeString('pt-BR');
    console.log(`🔄 [IdleTimeout] Reset #${resetCountRef.current} às ${timestamp}`);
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
  }, [timeoutMs, warningMs, clearTimeouts, effectiveTimeoutMinutes, effectiveWarningMinutes]);

  useEffect(() => {
    if (!enabled) {
      console.log('⏸️ [IdleTimeout] Sistema desabilitado (usuário não logado)');
      clearTimeouts();
      return;
    }
    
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
    };
  }, [enabled, resetTimer, clearTimeouts]);

  return {
    isWarning,
    resetTimer,
    clearTimeouts
  };
};
