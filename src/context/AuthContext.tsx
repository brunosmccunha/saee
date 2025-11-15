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
  const queryClient = useQueryClient();

  usePerformanceMonitor();

  const { bonds } = useUserBonds(userId);

  // Timeout por inatividade
  const handleIdleTimeout = async () => {
    if (isIdleLogout) return;
    
    setIsIdleLogout(true);
    setShowIdleWarning(false);
    
    await supabase.auth.signOut({ scope: 'local' });
    
    setSession(null);
    setUser(null);
    setUserId(null);
    
    toast({
      variant: "destructive",
      title: "Sessão encerrada por inatividade",
      description: "Sua sessão foi encerrada após 30 minutos de inatividade."
    });
    
    setIsIdleLogout(false);
  };

  const handleIdleWarning = () => {
    setShowIdleWarning(true);
  };

  const handleStayActive = () => {
    setShowIdleWarning(false);
  };

  useIdleTimeout({
    timeoutMinutes: 30,
    warningMinutes: 2,
    onIdle: handleIdleTimeout,
    onWarning: handleIdleWarning,
    enabled: !!user
  });

  // Função SIMPLES para buscar dados do usuário
  const fetchUserData = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, email, force_password_change')
        .eq('id', userId)
        .single();
        
      if (error) {
        console.error('Erro ao buscar usuário:', error);
        if (error.code === 'PGRST116') {
          await supabase.auth.signOut();
          toast({
            variant: "destructive",
            title: "Erro de sincronização",
            description: "Sua conta precisa ser sincronizada."
          });
        }
        setLoading(false);
        return;
      }
      
      if (data) {
        setUserId(data.id);
        setForcePasswordChange(data.force_password_change || false);
      }
      
      setLoading(false);
    } catch (err) {
      console.error('Erro em fetchUserData:', err);
      setLoading(false);
    }
  };

  // Setup do listener de Auth
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔐 Auth evento:', event);
      
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        await fetchUserData(session.user.id);
      } else {
        setUserId(null);
        setForcePasswordChange(false);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Inicializar sessão no mount
  useEffect(() => {
    const initSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          await fetchUserData(session.user.id);
        } else {
          setLoading(false);
        }
      } catch (err) {
        console.error('Erro ao verificar sessão:', err);
        setLoading(false);
      }
    };

    initSession();
  }, []);

  // Função de login
  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.user) {
        await fetchUserData(data.user.id);
      }
    } catch (error: any) {
      console.error('Erro no login:', error);
      throw error;
    }
  };

  // Função de registro
  const signUp = async (email: string, password: string, name: string) => {
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name }
        }
      });

      if (error) throw error;
    } catch (error: any) {
      console.error('Erro no registro:', error);
      throw error;
    }
  };

  // Função de logout
  const signOut = async () => {
    try {
      try {
        if (userId) {
          await cleanupOrphanNotifications();
        }
      } catch (cleanupError) {
        console.error('Erro ao limpar notificações:', cleanupError);
      }

      await supabase.auth.signOut({ scope: 'local' });
      
      queryClient.clear();
      
      setUser(null);
      setSession(null);
      setUserId(null);
      setForcePasswordChange(false);
      
      sessionStorage.clear();
      
      const supabaseKeys = Object.keys(localStorage).filter(key => 
        key.startsWith('sb-') || key.includes('supabase')
      );
      supabaseKeys.forEach(key => localStorage.removeItem(key));
      
      SessionLock.unlock();

      logger.info('✅ Logout completo');
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
      throw error;
    }
  };

  // Criar usuário admin
  const createAdminUser = async (email: string, password: string, name: string): Promise<boolean> => {
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            role: 'admin'
          }
        }
      });

      if (error) {
        console.error('Erro ao criar admin:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Erro ao criar admin:', error);
      return false;
    }
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        session, 
        loading, 
        bonds,
        forcePasswordChange,
        signIn, 
        signUp, 
        signOut,
        createAdminUser
      }}
    >
      {children}
      
      <AlertDialog open={showIdleWarning} onOpenChange={setShowIdleWarning}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sessão prestes a expirar</AlertDialogTitle>
            <AlertDialogDescription>
              Sua sessão será encerrada em breve devido à inatividade. 
              Deseja continuar conectado?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={handleStayActive}>
              Continuar conectado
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
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
