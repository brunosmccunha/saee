import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { UserBond } from '@/types/userBonds';
import { useUserBonds } from '@/hooks/useUserBonds';
import { useIdleTimeout } from '@/hooks/useIdleTimeout';
import { usePerformanceMonitor } from '@/hooks/usePerformanceMonitor';
import { cleanupOrphanNotifications } from '@/utils/cleanupOrphanNotifications';
import { SessionLock } from '@/utils/sessionLock';
import { logger } from '@/lib/logger';
import { useQueryClient } from '@tanstack/react-query';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type AuthContextType = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  bonds: UserBond[];
  forcePasswordChange: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signOut: () => Promise<void>;
  createAdminUser: (email: string, password: string, name: string) => Promise<boolean>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [forcePasswordChange, setForcePasswordChange] = useState(false);
  const [showIdleWarning, setShowIdleWarning] = useState(false);
  const [isIdleLogout, setIsIdleLogout] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient(); // ✅ Para invalidar cache em hard refresh

  // ✅ Monitorar performance do sistema
  usePerformanceMonitor();

  // Hook de vínculos - será inicializado quando houver userId
  const { bonds } = useUserBonds(userId);

  // ✅ FASE 4: Monitorar expiração de sessão
  useEffect(() => {
    if (!session) return;
    
    const expiresAt = session.expires_at;
    if (expiresAt) {
      const expiryDate = new Date(expiresAt * 1000);
      const now = new Date();
      const minutesUntilExpiry = Math.floor((expiryDate.getTime() - now.getTime()) / 60000);
      
      console.log('🕐 [Auth] Sessão expira em:', minutesUntilExpiry, 'minutos', `(${expiryDate.toLocaleTimeString('pt-BR')})`);
      
      // Alertar 5 minutos antes da expiração do token
      if (minutesUntilExpiry <= 5 && minutesUntilExpiry > 0) {
        console.warn('⚠️ [Auth] Token expirará em breve - será refreshed automaticamente');
      }
    }
  }, [session]);

  // Sistema de timeout por inatividade (30 minutos)
  const handleIdleTimeout = async () => {
    logger.debug('🚪 [AuthContext.handleIdleTimeout] Chamado - iniciando logout por inatividade', {
      timestamp: new Date().toISOString()
    });
    
    // Evitar múltiplas chamadas simultâneas
    if (isIdleLogout) {
      logger.warn('⚠️ [AuthContext.handleIdleTimeout] Logout já em andamento, ignorando');
      return;
    }
    
    setIsIdleLogout(true);
    logger.info('⏱️ [AuthContext.handleIdleTimeout] Sessão expirada por inatividade');
    setShowIdleWarning(false);
    
    // Forçar logout completo e limpar storage
    logger.debug('📤 [AuthContext.handleIdleTimeout] Executando signOut do Supabase');
    await supabase.auth.signOut({ scope: 'local' });
    
    // Limpar estados manualmente para garantir
    logger.debug('🧹 [AuthContext.handleIdleTimeout] Limpando estados da sessão');
    setSession(null);
    setUser(null);
    setUserId(null);
    
    toast({
      variant: "destructive",
      title: "Sessão encerrada por inatividade",
      description: "Você foi desconectado após 30 minutos de inatividade.",
    });
    
    // Resetar flag após 2 segundos
    setTimeout(() => {
      setIsIdleLogout(false);
    }, 2000);
  };

  const handleIdleWarning = () => {
    logger.debug('⚠️ [AuthContext.handleIdleWarning] Chamado - exibindo aviso', {
      timestamp: new Date().toISOString()
    });
    setShowIdleWarning(true);
  };

  const handleActivity = () => {
    if (showIdleWarning) {
      logger.debug('✓ [AuthContext.handleActivity] Atividade detectada, sessão mantida');
      setShowIdleWarning(false);
    }
  };

  const { resetTimer } = useIdleTimeout({
    timeoutMinutes: 30,
    warningMinutes: 2,
    onIdle: handleIdleTimeout,
    onWarning: handleIdleWarning,
    onActivity: handleActivity,
    enabled: !!user, // Só ativar se usuário logado
  });

  const handleContinueSession = () => {
    setShowIdleWarning(false);
    resetTimer();
    toast({
      title: "Sessão mantida",
      description: "Sua sessão foi renovada.",
    });
  };

  // Função de limpeza automática do localStorage
  const cleanupLocalStorage = () => {
    try {
      const theme = localStorage.getItem('theme');
      
      // Obter TODAS as chaves do Supabase
      const supabaseKeys = Object.keys(localStorage).filter(k => 
        k.startsWith('sb-') || k.startsWith('saee-')
      );
      
      console.log(`🧹 [AuthContext.cleanupLocalStorage] Verificando ${supabaseKeys.length} chaves do Supabase...`);
      
      // Verificar se há sessão válida (usar a mesma chave do cliente Supabase)
      const sessionKey = 'saee-auth-session';
      const sessionData = localStorage.getItem(sessionKey);
      
      if (sessionData) {
        try {
          const parsed = JSON.parse(sessionData);
          const expiresAt = parsed.expires_at;
          const now = Math.floor(Date.now() / 1000);
          
          if (expiresAt && expiresAt < now) {
            console.warn(`⚠️ [cleanupLocalStorage] Sessão EXPIRADA (${expiresAt} < ${now}) - limpando TUDO`);
            supabaseKeys.forEach(k => localStorage.removeItem(k));
            SessionLock.unlock();
          } else {
            console.log(`✅ [cleanupLocalStorage] Sessão válida (expira em ${new Date(expiresAt * 1000).toLocaleString()})`);
          }
        } catch (e) {
          console.error(`❌ [cleanupLocalStorage] Erro ao parsear sessão - limpando TUDO`, e);
          supabaseKeys.forEach(k => localStorage.removeItem(k));
          SessionLock.unlock();
        }
      } else {
        console.log(`🧹 [cleanupLocalStorage] Sem sessão ativa - limpando chaves órfãs (${supabaseKeys.length})`);
        supabaseKeys.forEach(k => localStorage.removeItem(k));
        SessionLock.unlock();
      }
      
      // Restaurar tema
      if (theme) localStorage.setItem('theme', theme);
      
    } catch (error) {
      console.error('❌ [cleanupLocalStorage] Erro crítico na limpeza:', error);
    }
  };

  useEffect(() => {
    // ✅ LIMPAR PRIMEIRO, antes de qualquer coisa
    cleanupLocalStorage();
    
    // ✅ DETECTAR HARD REFRESH IMEDIATAMENTE
    const isHardRefresh = 
      (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming)?.type === 'reload';
    
    if (isHardRefresh) {
      console.info('🔄 [Auth] Hard refresh detectado - LOGOUT FORÇADO', {
        hasSession: !!session,
        timestamp: new Date().toISOString()
      });
      
      // ✅ LIMPAR ESTADO IMEDIATAMENTE (síncrono)
      setUser(null);
      setSession(null);
      setUserId(null);
      setForcePasswordChange(false);
      setLoading(false);
      
      // ✅ LIMPAR STORAGE COMPLETAMENTE (síncrono)
      localStorage.clear(); // Remove TUDO incluindo sessão Supabase
      sessionStorage.clear();
      
      // ✅ LOGOUT NO SUPABASE (async mas não esperamos)
      supabase.auth.signOut({ scope: 'local' }).catch(console.warn);
      
      // ✅ REDIRECIONAR IMEDIATAMENTE (síncrono)
      window.location.href = '/login';
      
      // ✅ PARAR EXECUÇÃO DO USEEFFECT - impede configuração de onAuthStateChange
      return () => {};
    }
    
    let mounted = true;
    let safetyTimeout: NodeJS.Timeout | null = null;
    
    logger.debug('🎬 [AuthContext] Inicializando autenticação', {
      timestamp: new Date().toISOString()
    });
    
    // Função auxiliar para buscar dados do usuário
    const fetchUserData = async (userId: string, email: string, source: string) => {
      const startTime = Date.now();
      console.log(`🔍 [${source}] ══════ fetchUserData INÍCIO ══════`, { userId, email });
      
      // ✅ OTIMIZAÇÃO: Tentar buscar do cache primeiro (sessionStorage)
      const cacheKey = `user-cache-${userId}`;
      const cached = sessionStorage.getItem(cacheKey);
      
      if (cached) {
        try {
          const cachedData = JSON.parse(cached);
          const cacheAge = Date.now() - cachedData.timestamp;
          
          // Se cache < 5 minutos, usar
          if (cacheAge < 5 * 60 * 1000) {
            console.log(`⚡ [${source}] Usando cache (idade: ${Math.floor(cacheAge / 1000)}s)`);
            
            // ✅ VERIFICAÇÃO: Avisar se source for onAuthStateChange (possível problema)
            if (source === 'onAuthStateChange') {
              console.warn(`⚠️ [${source}] Usando cache durante onAuthStateChange - pode estar usando dados desatualizados`);
            }
            
            if (mounted) {
              setUserId(cachedData.id);
              setForcePasswordChange(cachedData.force_password_change || false);
              setLoading(false);
            }
            
            return true;
          } else {
            console.log(`🕐 [${source}] Cache expirado (${Math.floor(cacheAge / 1000)}s) - buscando do DB`);
            sessionStorage.removeItem(cacheKey);
          }
        } catch (e) {
          console.warn(`⚠️ [${source}] Erro ao ler cache - ignorando`, e);
        }
      }
      
      // ✅ CORREÇÃO: Safety timeout aumentado para 30s devido a lentidão do DB
      safetyTimeout = setTimeout(() => {
        console.warn(`⚠️ [${source}] fetchUserData demorou mais de 30s - forçando loading=false!`, {
          userId,
          email,
          duration: Date.now() - startTime
        });
        
        if (mounted) {
          setLoading(false); // ✅ CRÍTICO: Destravar aplicação
          logger.error(`⏱️ [${source}] Query abortada por timeout - usuário pode tentar novamente`);
        }
      }, 30000); // Aumentado de 15000 para 30000 devido a lentidão do Supabase
      
      try {
        const queryStart = Date.now();
        
        // ✅ OTIMIZAÇÃO: Usar função SECURITY DEFINER para bypass de RLS (<100ms)
        const result = await supabase.rpc('get_own_user_profile' as any).maybeSingle();
        const data = result.data as { id: string; email: string; force_password_change: boolean } | null;
        const error = result.error;

        
        // Limpar timeout se query completou
        if (safetyTimeout) clearTimeout(safetyTimeout);
        
        console.log(`✅ [${source}] Query users concluída em ${Date.now() - queryStart}ms`);
        
        if (error) {
          logger.error(`❌ [${source}] Erro ao buscar usuário em ${Date.now() - startTime}ms:`, {
            error: error.message,
            code: error.code,
            details: error.details,
            userId,
            email,
            duration: Date.now() - startTime
          });
          
          if (error.code === 'PGRST116') {
            // Usuário não existe na tabela users
            logger.error(`❌ [${source}] Usuário existe em auth.users mas não na tabela users`);
            await supabase.auth.signOut();
            if (mounted) {
              setUser(null);
              setSession(null);
              setUserId(null);
              setForcePasswordChange(false);
              toast({
                variant: "destructive",
                title: "Erro de sincronização",
                description: "Sua conta precisa ser sincronizada. Entre em contato com o administrador."
              });
            }
            return false;
          } else {
            logger.warn(`⚠️ [${source}] Erro temporário ao buscar dados - mantendo sessão`);
            return false;
          }
        }
        
        if (data && mounted) {
          // ✅ SALVAR NO CACHE (sessionStorage - limpa ao fechar navegador)
          sessionStorage.setItem(cacheKey, JSON.stringify({
            id: data.id,
            email: data.email,
            force_password_change: data.force_password_change,
            timestamp: Date.now()
          }));
          
          setUserId(data.id);
          setForcePasswordChange(data.force_password_change || false);
          setLoading(false);
          
          console.log(`⏱️ [${source}] ══════ fetchUserData FIM (${Date.now() - startTime}ms) ══════`);
          return true;
        }
        
        if (mounted) setLoading(false);
        return false;
        
      } catch (err) {
        if (safetyTimeout) clearTimeout(safetyTimeout);
        logger.error(`❌ [${source}] Exceção em fetchUserData:`, err);
        if (mounted) setLoading(false);
        return false;
      }
    };
    
    // Configurar listener PRIMEIRO
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;
      
      // Ignorar eventos automáticos durante logout por inatividade
      if (isIdleLogout && event === 'SIGNED_IN') {
        logger.debug('🚫 [onAuthStateChange] Ignorando evento automático durante logout:', event);
        return;
      }
      
      logger.debug('🔐 [onAuthStateChange] Evento de autenticação recebido', {
        event,
        newEmail: session?.user?.email,
        currentEmail: user?.email,
        timestamp: new Date().toISOString()
      });
      
      // Validação de troca de usuário
      if (session?.user && user && user.email !== session.user.email && event !== 'SIGNED_IN') {
        logger.error('⚠️ [onAuthStateChange] Tentativa de trocar usuário durante sessão ativa!', {
          currentUser: user.email,
          newUser: session.user.email,
          event
        });
        
        toast({
          variant: "destructive",
          title: "Erro de autenticação",
          description: "Detectada tentativa de mudança de sessão. Por favor, faça logout primeiro."
        });
        
        return;
      }
      
      logger.debug('🔄 [onAuthStateChange] Atualizando session e user...');
      setSession(session);
      setUser(session?.user ?? null);
      
      // Buscar dados do usuário se houver sessão
      if (session?.user) {
        // ✅ CORREÇÃO DO DEADLOCK: Se for USER_UPDATED, diferir fetchUserData
        if (event === 'USER_UPDATED') {
          const cacheKey = `user-cache-${session.user.id}`;
          sessionStorage.removeItem(cacheKey);
          console.log('🔄 [onAuthStateChange] USER_UPDATED detectado - diferindo fetchUserData');
          
          // Esperar 100ms para a transação do UPDATE terminar
          setTimeout(() => {
            console.log('🔄 [onAuthStateChange] Executando fetchUserData após timeout');
            fetchUserData(session.user.id, session.user.email || '', 'onAuthStateChange');
          }, 100);
          
          // NÃO chamar fetchUserData aqui - retornar early
          logger.debug('✅ [onAuthStateChange] USER_UPDATED processado, fetchUserData diferido');
          if (mounted) {
            setLoading(false);
          }
          return;
        }
        
        // ✅ Rodar em background sem travar a UI
        fetchUserData(session.user.id, session.user.email || '', 'onAuthStateChange');
      } else {
        logger.debug('🧹 [onAuthStateChange] Sem sessão - limpando estados');
        if (mounted) {
          setUserId(null);
          setForcePasswordChange(false);
        }
      }
      
      logger.debug('✅ [onAuthStateChange] Processamento concluído, loading = false');
      if (mounted) {
        setLoading(false); // ✅ Não depende mais da RPC
      }
    });
    
    // DEPOIS verificar sessão existente
    const initSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          logger.error('❌ [getSession] Erro ao obter sessão:', error);
          if (mounted) {
            setLoading(false);
          }
          return;
        }
        
        logger.debug('🔐 [AuthContext.getSession] Verificando sessão existente', {
          email: session?.user?.email,
          hasSession: !!session,
          jwt: session?.access_token ? 'presente' : 'ausente',
          timestamp: new Date().toISOString()
        });
        
        if (mounted) {
          setSession(session);
          setUser(session?.user ?? null);
        }
        
        if (session?.user) {
          // Limpar notificações órfãs ao fazer login
          cleanupOrphanNotifications();
          // ✅ Rodar em background sem travar a UI
          fetchUserData(session.user.id, session.user.email || '', 'getSession');
        } else {
          if (mounted) {
            setUserId(null);
            setForcePasswordChange(false);
          }
        }
        
        logger.debug('✅ [getSession] Processamento concluído, loading = false');
        if (mounted) {
          setLoading(false); // ✅ Não espera mais a RPC
        }
      } catch (err: any) {
        logger.error('❌ [getSession] Exceção ao verificar sessão:', err);
        if (mounted) {
          setLoading(false);
        }
      }
    };
    
    initSession();
    
    return () => {
      mounted = false;
      if (safetyTimeout) clearTimeout(safetyTimeout);
      logger.debug('🧹 [AuthContext] Removendo listener de autenticação');
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const startTime = Date.now();
    logger.debug('🔐 [AuthContext.signIn] ══════ INÍCIO DO LOGIN ══════', {
      email,
      timestamp: new Date().toISOString()
    });
    
    try {
      setIsIdleLogout(false);
      setLoading(true);
      
      // 1. Clean up previous session - SEM chamar signOut para evitar deadlock
      SessionLock.unlock();
      logger.debug('🧹 [AuthContext.signIn] Limpando sessão anterior...');
      
      // Limpar localStorage diretamente (mais rápido, sem side effects)
      localStorage.removeItem('saee-auth-session');
      setSession(null);
      setUser(null);
      setUserId(null);
      setForcePasswordChange(false);
      
      logger.debug('✅ [AuthContext.signIn] Sessão anterior limpa');

      // 2. Authenticate with Supabase Auth FIRST (this creates the JWT)
      logger.debug('🔐 [AuthContext.signIn] Autenticando com Supabase Auth...');
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        logger.error('❌ [AuthContext.signIn] Erro na autenticação Supabase:', {
          error: signInError.message,
          timestamp: new Date().toISOString()
        });
        if (signInError.message === 'Invalid login credentials') {
          throw new Error('Credenciais inválidas. Verifique seu e-mail e senha.');
        }
        throw signInError;
      }

      logger.debug('✅ [AuthContext.signIn] Autenticação bem-sucedida');
      
      // ✅ Invalidar cache de permissões consolidadas após login
      await queryClient.invalidateQueries({ queryKey: ['consolidated-permissions'] });
      await queryClient.invalidateQueries({ queryKey: ['user-permissions'] });
      await queryClient.invalidateQueries({ queryKey: ['user-group'] });
      console.log('🔄 [AuthContext.signIn] Cache de permissões e grupos invalidado');

      // 3. Get the new session (now we have a JWT)
      const { data: { session: newSession } } = await supabase.auth.getSession();
      logger.debug('🔐 [AuthContext.signIn] Nova sessão estabelecida', {
        email: newSession?.user?.email,
        timestamp: new Date().toISOString(),
        jwt: newSession?.access_token?.substring(0, 20) + '...',
        expiresAt: newSession?.expires_at ? new Date(newSession.expires_at * 1000).toISOString() : 'N/A'
      });

      // 4. NOW verify user exists in our users table AND get force_password_change using auth.uid()
      logger.debug('🔍 [AuthContext.signIn] Buscando dados do usuário na tabela users:', newSession!.user.id);
      
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('id, force_password_change, active')
        .eq('id', newSession!.user.id)  // ✅ Usar auth.uid() da sessão (compatível com RLS)
        .single();

      if (userError) {
        logger.warn('⚠️ [AuthContext.signIn] Erro ao buscar dados do usuário:', userError);
        console.error('❌ Erro detalhado ao buscar usuário:', {
          code: userError.code,
          message: userError.message,
          details: userError.details,
          hint: userError.hint,
          user_id: newSession!.user.id,
          email: newSession!.user.email
        });
        
        // ✅ Só mostrar toast se for erro crítico (registro não encontrado)
        // Erros de RLS após correção não devem aparecer aqui
        if (userError.code === 'PGRST116') {
          toast({
            variant: 'destructive',
            title: 'Erro',
            description: 'Usuário não encontrado no sistema. Contate o administrador.'
          });
          setLoading(false);
          return;
        }
        
        // ✅ Para outros erros, continuar com defaults (provavelmente RLS)
        logger.warn('⚠️ [AuthContext.signIn] Continuando login com valores padrão');
        setSession(newSession);
        setUser(newSession?.user ?? null);
        setUserId(newSession!.user.id);
        setForcePasswordChange(false);
        SessionLock.lock(newSession!.user.email!);
        setLoading(false);
        return;
      }

      if (!userData) {
        logger.error('❌ [AuthContext.signIn] Usuário não encontrado na tabela users');
        
        // ✅ Mesma lógica: continuar com defaults ao invés de bloquear login
        logger.warn('⚠️ [AuthContext.signIn] Continuando login com valores padrão');
        setSession(newSession);
        setUser(newSession?.user ?? null);
        setUserId(newSession!.user.id);
        setForcePasswordChange(false);
        SessionLock.lock(newSession!.user.email!);
        
        toast({
          variant: "destructive",
          title: "Aviso",
          description: "Usuário não encontrado no sistema. Contate o administrador."
        });
        
        setLoading(false);
        return;
      }

      logger.debug('✅ [AuthContext.signIn] Dados do usuário encontrados', {
        userId: userData.id,
        force_password_change: userData.force_password_change,
        active: userData.active
      });

      // 4.5 Verificar se usuário está ativo
      if (userData.active === false) {
        logger.warn('🚫 [AuthContext.signIn] Usuário desativado tentando login:', {
          userId: userData.id,
          email: newSession!.user.email
        });
        
        // Fazer logout imediato
        await supabase.auth.signOut({ scope: 'local' });
        setSession(null);
        setUser(null);
        setUserId(null);
        setLoading(false);
        
        toast({
          variant: 'destructive',
          title: 'Conta desativada',
          description: 'Sua conta foi desativada. Entre em contato com o administrador.'
        });
        
        throw new Error('Sua conta foi desativada. Entre em contato com o administrador.');
      }

      // 5. Update state and complete login - CRITICAL: set forcePasswordChange BEFORE returning
      logger.debug('🔄 [AuthContext.signIn] Atualizando estados do contexto...');
      setSession(newSession);
      setUser(newSession?.user ?? null);
      setUserId(userData.id);
      setForcePasswordChange(userData.force_password_change || false);
      SessionLock.lock(newSession!.user.email!);
      
      logger.debug('✅ [AuthContext.signIn] Estado sincronizado', {
        userId: userData.id,
        forcePasswordChange: userData.force_password_change || false,
        sessionLocked: true
      });
      
      // Limpar notificações órfãs
      cleanupOrphanNotifications();
      
      const elapsed = Date.now() - startTime;
      logger.debug('✅ [AuthContext.signIn] ══════ LOGIN COMPLETO ══════', {
        totalTime: `${elapsed}ms`,
        timestamp: new Date().toISOString()
      });

      toast({
        title: "Login realizado com sucesso",
        description: "Bem-vindo de volta!",
      });
      
    } catch (error: any) {
      const elapsed = Date.now() - startTime;
      logger.error('❌ [AuthContext.signIn] Erro no login', {
        error: error.message,
        stack: error.stack,
        totalTime: `${elapsed}ms`,
        timestamp: new Date().toISOString()
      });
      toast({
        variant: "destructive",
        title: "Erro ao fazer login",
        description: error.message || "Erro ao fazer login",
      });
      throw error;
    } finally {
      logger.debug('🔄 [AuthContext.signIn] Finalizando (loading = false)');
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, name: string) => {
    try {
      setLoading(true);
      
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
          },
          emailRedirectTo: window.location.origin,
        },
      });

      if (error) {
        throw error;
      }
      
      toast({
        title: "Cadastro realizado com sucesso",
        description: "Você já pode fazer login.",
      });
      
      // Criar entrada na tabela de usuários
      await supabase.from('users').insert([{
        name: name,
        email: email,
        type: 'Administrador',
        identifier: 'ADMIN' + Math.floor(100000 + Math.random() * 900000)
      }]);
      
    } catch (error: any) {
      console.error('Erro ao fazer cadastro:', error);
      toast({
        variant: "destructive",
        title: "Erro ao fazer cadastro",
        description: error.message,
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    console.log('🚪 [AuthContext.signOut] Iniciando logout');
    const logoutStart = Date.now();
    
    try {
      // Timeout de 3s para signOut do Supabase
      console.log('⏰ [signOut] Tentando supabase.auth.signOut com timeout de 3s...');
      await Promise.race([
        supabase.auth.signOut({ scope: 'global' }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout de 3s no signOut')), 3000))
      ]);
      console.log(`✅ [signOut] supabase.auth.signOut concluído em ${Date.now() - logoutStart}ms`);
    } catch (error) {
      console.error(`❌ [signOut] Erro ou timeout no supabase.auth.signOut após ${Date.now() - logoutStart}ms:`, error);
    } finally {
      // SEMPRE executar limpeza e redirect, mesmo com erro
      console.log('🧹 [signOut] Iniciando limpeza de sessão local...');
      
      SessionLock.unlock();
      const theme = localStorage.getItem('theme');
      
      // Limpar localStorage
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('sb-') || key.startsWith('saee-')) {
          localStorage.removeItem(key);
        }
      });
      
      // Restaurar tema
      if (theme) {
        localStorage.setItem('theme', theme);
      }
      
      // Limpar estados
      setSession(null);
      setUser(null);
      setUserId(null);
      setForcePasswordChange(false);
      
      console.log(`✅ [signOut] Limpeza concluída em ${Date.now() - logoutStart}ms. Redirecionando para /login...`);
      
      // SEMPRE redirecionar
      window.location.href = '/login';
    }
  };

  const createAdminUser = async (email: string, password: string, name: string) => {
    try {
      // Criar o usuário via auth
      const { error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
          },
          emailRedirectTo: window.location.origin,
        },
      });

      if (authError) throw authError;

      // Criar entrada na tabela de usuários como administrador
      const { error: usersError } = await supabase
        .from('users')
        .insert([{
          name: name,
          type: 'Administrador',
          identifier: 'ADMIN' + Math.floor(100000 + Math.random() * 900000),
          email: email
        }]);

      if (usersError) throw usersError;

      toast({
        title: "Usuário administrador criado com sucesso",
        description: "Use as credenciais fornecidas para fazer login",
      });

      return true;
    } catch (error: any) {
      console.error('Erro ao criar usuário administrador:', error);
      toast({
        variant: "destructive",
        title: "Erro ao criar usuário administrador",
        description: error.message,
      });
      return false;
    }
  };

  const value = {
    user,
    session,
    loading,
    bonds,
    forcePasswordChange,
    signIn,
    signUp,
    signOut,
    createAdminUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
      
      <AlertDialog open={showIdleWarning} onOpenChange={setShowIdleWarning}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sessão Inativa</AlertDialogTitle>
            <AlertDialogDescription>
              Sua sessão está inativa há algum tempo. Por segurança, você será desconectado em 2 minutos caso não haja atividade.
              <br /><br />
              Deseja continuar conectado?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={handleContinueSession}>
              Continuar Conectado
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    // Durante hot reload, retornar um contexto padrão em vez de lançar erro
    console.warn("useAuth chamado fora do AuthProvider - usando valores padrão");
    return {
      user: null,
      session: null,
      loading: true,
      bonds: [],
      forcePasswordChange: false,
      signIn: async () => {},
      signUp: async () => {},
      signOut: async () => {},
      createAdminUser: async () => false,
    };
  }
  return context;
};
