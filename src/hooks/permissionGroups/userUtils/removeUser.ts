
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

/**
 * Removes a user from a profile
 */
export const removeUserFromProfile = async (userProfileId: string) => {
  const { toast } = useToast();
  
  try {
    console.log('Removendo usuário do perfil, id:', userProfileId);
    // Obter o perfil_id antes de remover para poder atualizar a lista depois
    const { data: userProfileData, error: fetchError } = await supabase
      .from('user_profiles')
      .select('profile_id')
      .eq('id', userProfileId)
      .single();

    if (fetchError) {
      console.error('Erro ao buscar informações do perfil:', fetchError);
      throw fetchError;
    }

    const profileId = userProfileData.profile_id;

    const { error } = await supabase
      .from('user_profiles')
      .delete()
      .eq('id', userProfileId);

    if (error) {
      console.error('Erro ao remover usuário do perfil:', error);
      throw error;
    }
    
    toast({
      title: "Usuário removido",
      description: "Usuário removido do perfil com sucesso",
    });
    
    return { success: true, profileId };
  } catch (error: any) {
    toast({
      variant: "destructive",
      title: "Erro ao remover usuário",
      description: error.message,
    });
    return { success: false, profileId: null };
  }
};
