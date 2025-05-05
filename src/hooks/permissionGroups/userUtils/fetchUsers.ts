
import { supabase } from '@/integrations/supabase/client';
import { UserProfile } from '@/types/permissionGroups';

/**
 * Fetches users for a specific profile
 */
export const fetchProfileUsers = async (profileId: string) => {
  try {
    console.log('Buscando usuários para o perfil:', profileId);
    const { data, error } = await supabase
      .from('user_profiles')
      .select(`
        id, 
        user_id, 
        profile_id, 
        created_at
      `)
      .eq('profile_id', profileId);

    if (error) {
      console.error('Erro ao buscar usuários do perfil:', error);
      throw error;
    }
    
    console.log('Usuários encontrados:', data);
    
    // Obter detalhes dos usuários
    const usersWithDetails = await Promise.all(data.map(async (userProfile) => {
      try {
        // Buscar informações do usuário real no banco de dados
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('*')
          .eq('id', userProfile.user_id)
          .single();
        
        if (userError) throw userError;
        
        return {
          ...userProfile,
          user: userData ? {
            id: userData.id,
            name: userData.name,
            identifier: userData.identifier,
            email: userData.email
          } : undefined
        };
      } catch (err) {
        console.error('Erro ao buscar detalhes do usuário:', err);
        // Fallback para dados fictícios se o usuário real não for encontrado
        return {
          ...userProfile,
          user: {
            id: userProfile.user_id,
            name: `Usuário ${userProfile.user_id.substring(0, 4)}`,
            identifier: `ID-${userProfile.user_id.substring(0, 6)}`,
            email: `usuario-${userProfile.user_id.substring(0, 4)}@exemplo.com`
          }
        };
      }
    }));
    
    return usersWithDetails as UserProfile[];
  } catch (error) {
    console.error('Erro ao buscar usuários:', error);
    throw error;
  }
};
