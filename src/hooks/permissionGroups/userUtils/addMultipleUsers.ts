import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

/**
 * Adds multiple users to a profile in parallel
 * @param profileId - The profile ID to add users to
 * @param userIds - Array of user IDs to add
 * @returns True if all users were added successfully, false otherwise
 */
export const addMultipleUsersToProfile = async (
  profileId: string,
  userIds: string[]
): Promise<boolean> => {
  if (!profileId || !userIds || userIds.length === 0) {
    toast({
      variant: 'destructive',
      title: 'Erro de validação',
      description: 'ID do perfil e IDs dos usuários são obrigatórios',
    });
    return false;
  }

  try {
    // 1. Verificar se o perfil existe
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, profile_type')
      .eq('id', profileId)
      .single();

    if (profileError || !profile) {
      toast({
        variant: 'destructive',
        title: 'Perfil não encontrado',
        description: 'O perfil selecionado não existe',
      });
      return false;
    }

    // 2. Buscar usuários já no perfil para evitar duplicatas
    const { data: existingUserProfiles } = await supabase
      .from('user_profiles')
      .select('user_id')
      .eq('profile_id', profileId)
      .in('user_id', userIds);

    const existingUserIds = new Set(existingUserProfiles?.map(up => up.user_id) || []);
    const newUserIds = userIds.filter(id => !existingUserIds.has(id));

    if (newUserIds.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Usuários já adicionados',
        description: 'Todos os usuários selecionados já estão neste perfil',
      });
      return false;
    }

    // 3. Verificar compatibilidade de tipo dos usuários com o perfil
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id, type')
      .in('id', newUserIds);

    if (usersError || !users) {
      toast({
        variant: 'destructive',
        title: 'Erro ao validar usuários',
        description: usersError?.message || 'Erro desconhecido',
      });
      return false;
    }

    const isStudentProfile = profile.profile_type === 'student';
    const isGuardianProfile = profile.profile_type === 'guardian';
    
    const incompatibleUsers = users.filter(user => {
      const isStudent = user.type === 'Estudante';
      const isGuardian = user.type === 'Responsável';
      
      if (isStudentProfile) return !isStudent;
      if (isGuardianProfile) return !isGuardian;
      return isStudent || isGuardian;
    });

    if (incompatibleUsers.length > 0) {
      toast({
        variant: 'destructive',
        title: 'Tipo incompatível',
        description: `${incompatibleUsers.length} usuário(s) não é compatível com o tipo do perfil`,
      });
      return false;
    }

    // 4. Inserir todos os novos user_profiles em paralelo
    const insertPromises = newUserIds.map(userId =>
      supabase
        .from('user_profiles')
        .insert({
          profile_id: profileId,
          user_id: userId,
        })
    );

    const results = await Promise.all(insertPromises);
    
    // Verificar se todas as inserções foram bem-sucedidas
    const errors = results.filter(r => r.error);
    const successCount = results.length - errors.length;

    if (errors.length > 0) {
      console.error('Erros ao adicionar usuários:', errors);
      toast({
        variant: 'destructive',
        title: 'Erro parcial',
        description: `${successCount} usuário(s) adicionado(s), ${errors.length} falharam`,
      });
      return successCount > 0;
    }

    toast({
      title: 'Sucesso',
      description: `${successCount} usuário(s) adicionado(s) ao perfil`,
    });
    return true;

  } catch (error: any) {
    console.error('Erro ao adicionar múltiplos usuários:', error);
    toast({
      variant: 'destructive',
      title: 'Erro ao adicionar usuários',
      description: error.message,
    });
    return false;
  }
};
