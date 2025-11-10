import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

export interface UserProfileData {
  userId: string;
  userType: string;
  profiles: any[];
  isAdmin: boolean;
  isCLAI: boolean;
  isCoordenador: boolean;
  isDocente: boolean;
  dominantProfile: 'admin' | 'clai' | 'coordenador' | 'docente' | 'user';
  groupId?: string;
}

export const useUserProfiles = () => {
  const { user } = useAuth();
  
  const { data, isLoading } = useQuery({
    queryKey: ['user-profiles', user?.email],
    queryFn: async (): Promise<UserProfileData | null> => {
      if (!user?.email) return null;

      const { data: userData } = await supabase
        .from('users')
        .select('id, type, email')
        .eq('email', user.email)
        .single();
      
      if (!userData) return null;
      
      // Buscar todos os perfis do usuário
      const { data: userProfiles } = await supabase
        .from('user_profiles')
        .select(`
          profile:profiles(
            id,
            name,
            group_id,
            profile_type
          )
        `)
        .eq('user_id', userData.id);
      
      // Determinar perfil dominante
      const profileNames = userProfiles?.map((up: any) => up.profile?.name) || [];
      
      const isAdmin = profileNames.includes('Administradores');
      const isCLAI = profileNames.includes('CLAI');
      const isCoordenador = profileNames.includes('Coordenadores de Cursos');
      const isDocente = profileNames.includes('Professores') || userData.type === 'Docente';
      
      const groupId = userProfiles?.[0]?.profile?.group_id;
      
      return {
        userId: userData.id,
        userType: userData.type,
        profiles: userProfiles || [],
        isAdmin,
        isCLAI,
        isCoordenador,
        isDocente,
        dominantProfile: isAdmin ? 'admin' : 
                        isCLAI ? 'clai' : 
                        isCoordenador ? 'coordenador' : 
                        isDocente ? 'docente' : 'user',
        groupId
      };
    },
    staleTime: 10 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });
  
  return { data, isLoading };
};
