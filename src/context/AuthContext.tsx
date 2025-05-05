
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
      // Check if the user exists in our users table
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      if (userError) {
        console.error('Error fetching user:', userError);
        throw new Error('Usuário não encontrado. Verifique seu e-mail.');
      }

      if (!userData) {
        throw new Error('Usuário não encontrado. Verifique seu e-mail.');
      }

      // For users created through the Users interface, attempt to sign in with Supabase Auth
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      // If there's no error, the sign in was successful
      if (!error) {
        toast({
          title: "Login realizado com sucesso",
          description: "Bem-vindo de volta!",
        });
        return;
      }

      // Handle auth errors
      if (error.message === 'Invalid login credentials' || error.message === 'Email not confirmed') {
        // Create a new auth user with the provided credentials
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name: userData.name,
            },
            emailRedirectTo: window.location.origin,
          },
        });

        if (signUpError) {
          console.error('Error creating auth user:', signUpError);
          throw new Error('Erro ao criar credenciais de autenticação. Por favor, tente novamente.');
        }

        // Now try to sign in again without confirmation
        const { error: secondSignInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (secondSignInError) {
          // If there's still an error, try to update the email confirmation status
          // This is a workaround since we can't directly update the auth.users table
          try {
            // Final attempt - sign in with password
            const { error: finalSignInError } = await supabase.auth.signInWithPassword({
              email,
              password,
            });
            
            if (finalSignInError) {
              console.error('Final sign in attempt failed:', finalSignInError);
              throw new Error('Não foi possível fazer login. Por favor, entre em contato com o administrador.');
            }
            
            toast({
              title: "Login realizado com sucesso",
              description: "Credenciais de autenticação criadas e login realizado com sucesso!",
            });
          } catch (innerError: any) {
            console.error('Inner error during sign in:', innerError);
            throw new Error('Erro ao fazer login. Por favor, tente novamente mais tarde.');
          }
        } else {
          toast({
            title: "Login realizado com sucesso",
            description: "Credenciais de autenticação criadas e login realizado com sucesso!",
          });
        }
      } else {
        // If it's some other error, throw it
        throw error;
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
          // No email confirmation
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
          // No email confirmation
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
