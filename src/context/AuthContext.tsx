
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

type AuthContextType = {
  user: User | null;
  session: Session | null;
  loading: boolean;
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
  const { toast } = useToast();

  useEffect(() => {
    // Configura o listener para mudanças no estado de autenticação
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Verifica sessão existente
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const { error, data } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }
      
      toast({
        title: "Login realizado com sucesso",
        description: "Bem-vindo de volta!",
      });

      // If there's no user entry yet in the users table, create one
      if (data.user) {
        const { data: existingUser } = await supabase
          .from('users')
          .select('*')
          .eq('email', email)
          .limit(1);
          
        if (!existingUser || existingUser.length === 0) {
          await supabase.from('users').insert([{
            name: data.user.user_metadata.name || 'Usuário',
            email: email,
            type: 'Administrador',
            identifier: 'ADMIN' + Math.floor(100000 + Math.random() * 900000),
            password_hash: 'handled_by_auth_schema'
          }]);
        }
      }
    } catch (error: any) {
      console.error('Erro ao fazer login:', error);
      toast({
        variant: "destructive",
        title: "Erro ao fazer login",
        description: error.message === 'Invalid login credentials' 
          ? 'Credenciais inválidas. Verifique seu e-mail e senha.'
          : error.message,
      });
      throw error;
    }
  };

  const signUp = async (email: string, password: string, name: string) => {
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
          },
          // Auto confirm users for development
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
      
      // Create user entry in users table
      await supabase.from('users').insert([{
        name: name,
        email: email,
        type: 'Administrador',
        identifier: 'ADMIN' + Math.floor(100000 + Math.random() * 900000),
        password_hash: 'handled_by_auth_schema'
      }]);
      
    } catch (error: any) {
      console.error('Erro ao fazer cadastro:', error);
      toast({
        variant: "destructive",
        title: "Erro ao fazer cadastro",
        description: error.message,
      });
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      toast({
        title: "Logout realizado com sucesso",
      });
    } catch (error: any) {
      console.error('Erro ao fazer logout:', error);
      toast({
        variant: "destructive",
        title: "Erro ao fazer logout",
        description: error.message,
      });
    }
  };

  const createAdminUser = async (email: string, password: string, name: string) => {
    try {
      // Criar o usuário via auth
      const { error: authError, data } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
          },
          // Auto confirm users for development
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
          email: email,
          password_hash: 'handled_by_auth_schema'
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
    signIn,
    signUp,
    signOut,
    createAdminUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  }
  return context;
};
