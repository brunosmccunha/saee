
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

/**
 * Adds a user to a profile
 */
export const addUserToProfile = async (profileId: string, userId: string) => {
  try {
    console.log('Adicionando usuário ao perfil:', userId, profileId);
    
    // Check if profile exists first
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', profileId)
      .single();
    
    if (profileError) {
      console.error('Erro ao verificar perfil:', profileError);
      toast({
        variant: "destructive",
        title: "Perfil não encontrado",
        description: "O perfil informado não existe na base de dados.",
      });
      return false;
    }
    
    // Check if user exists in users table
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id')
      .eq('id', userId)
      .single();
    
    if (userError) {
      console.error('Erro ao verificar usuário:', userError);
      toast({
        variant: "destructive",
        title: "Usuário não encontrado",
        description: "O usuário informado não existe na base de dados.",
      });
      return false;
    }
    
    // Check if user already has this profile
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

    // Insert user to profile - let's log the exact values being inserted
    console.log('Inserindo relação user_profiles com:', {
      profile_id: profileId,
      user_id: userId
    });
    
    const { error } = await supabase
      .from('user_profiles')
      .insert([{ 
        profile_id: profileId, 
        user_id: userId 
      }]);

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
    console.error('Erro na função addUserToProfile:', error);
    toast({
      variant: "destructive",
      title: "Erro ao adicionar usuário",
      description: error.message,
    });
    return false;
  }
};
