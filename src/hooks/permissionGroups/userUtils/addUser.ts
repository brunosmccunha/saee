
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

/**
 * Adds a user to a profile
 */
export const addUserToProfile = async (profileId: string, userId: string) => {
  const { toast } = useToast();
  
  try {
    console.log('Adicionando usuário ao perfil:', userId, profileId);
    
    // Verificar se o usuário é válido na tabela auth.users
    const { data: authUser, error: authUserError } = await supabase.auth
      .admin.getUserById(userId);
    
    if (authUserError) {
      console.error('Erro ao verificar usuário no auth:', authUserError);
      const syncResult = await syncUserWithAuth(userId);
      if (!syncResult) return false;
    }
    
    // Verificar se o usuário já está associado ao perfil
    const { data: existingUsers, error: checkError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('profile_id', profileId)
      .eq('user_id', userId);

    if (checkError) {
      console.error('Erro ao verificar usuário existente:', checkError);
      throw checkError;
    }

    if (existingUsers && existingUsers.length > 0) {
      toast({
        variant: "destructive",
        title: "Usuário já adicionado",
        description: "Este usuário já está associado a este perfil.",
      });
      return false;
    }

    // Inserir o usuário no perfil
    const { error } = await supabase
      .from('user_profiles')
      .insert([{ profile_id: profileId, user_id: userId }]);

    if (error) {
      console.error('Erro ao adicionar usuário ao perfil:', error);
      throw error;
    }
    
    toast({
      title: "Usuário adicionado",
      description: "Usuário adicionado ao perfil com sucesso",
    });
    
    return true;
  } catch (error: any) {
    toast({
      variant: "destructive",
      title: "Erro ao adicionar usuário",
      description: error.message,
    });
    return false;
  }
};

/**
 * Syncs a user with the auth system if needed
 */
const syncUserWithAuth = async (userId: string) => {
  const { toast } = useToast();
  
  try {
    // Obter os dados do usuário da tabela users
    const { data: userData, error: userDataError } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (userDataError) {
      console.error('Erro ao buscar dados do usuário:', userDataError);
      toast({
        variant: "destructive",
        title: "Usuário não encontrado",
        description: "Não foi possível encontrar o usuário no sistema.",
      });
      return false;
    }
    
    // Gerar uma senha temporária aleatória
    const tempPassword = Math.random().toString(36).slice(-8) + 
                        Math.random().toString(36).toUpperCase().slice(-2) + 
                        "!2@";
    
    // Criar o usuário no auth com os dados existentes
    const { error: signUpError } = await supabase.auth.signUp({
      email: userData.email,
      password: tempPassword,
      options: {
        data: {
          name: userData.name,
        },
        emailRedirectTo: window.location.origin,
      },
    });
    
    if (signUpError) {
      console.error('Erro ao criar usuário no auth:', signUpError);
      toast({
        variant: "destructive",
        title: "Erro ao sincronizar usuário",
        description: "Não foi possível criar o usuário no sistema de autenticação.",
      });
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Erro ao sincronizar usuário com auth:', error);
    return false;
  }
};
