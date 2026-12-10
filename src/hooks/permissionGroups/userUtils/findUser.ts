import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

/**
 * Finds a user by their identifier (matricula/CPF) or name
 * Returns a single user for identifier search, or an array for name search
 */
export const findUser = async (searchTerm: string) => {
  try {
    const trimmedSearch = searchTerm.trim();
    
    // Detectar se é busca por nome (contém letras)
    const isNameSearch = /[a-zA-ZÀ-ÿ]/.test(trimmedSearch);
    
    if (isNameSearch) {
      // BUSCA POR NOME (insensível a acentos) - retorna array de usuários
      
      const { data: users, error } = await supabase
        .rpc('search_users_by_name', { search_term: trimmedSearch });
      
      if (error) {
        console.error('Erro ao buscar por nome:', error);
        throw error;
      }
      
      if (users && users.length > 0) {
        return users;
      }
      
      toast({
        variant: "destructive",
        title: "Usuário não encontrado",
        description: "Nenhum usuário encontrado com este nome.",
      });
      return null;
    } else {
      // BUSCA POR IDENTIFIER - retorna usuário único
      
      // ETAPA 1: Buscar o identificador em qualquer vínculo (ativo ou não)
      const { data: bondData, error: bondError } = await supabase
        .from('user_bonds')
        .select('user_id')
        .eq('identifier', trimmedSearch)
        .maybeSingle();
      
      if (bondError) {
        console.error('Erro ao buscar vínculo:', bondError);
      }
      
      // Se encontrou um vínculo, buscar o usuário pelo user_id
      if (bondData?.user_id) {
        
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('*')
          .eq('id', bondData.user_id)
          .single();
        
        if (userError) {
          console.error('Erro ao buscar usuário:', userError);
          throw userError;
        }
        
        if (userData) {
          return userData;
        }
      }
      
      // ETAPA 2: Fallback - buscar diretamente na tabela users
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('identifier', trimmedSearch)
        .maybeSingle();
      
      if (userError) {
        console.error('Erro ao buscar usuário:', userError);
        throw userError;
      }
      
      if (userData) {
        return userData;
      }
      
      // Nenhum resultado encontrado
      toast({
        variant: "destructive",
        title: "Usuário não encontrado",
        description: "Nenhum usuário encontrado com este identificador.",
      });
      return null;
    }
  } catch (error: any) {
    console.error('Erro ao buscar usuário:', error);
    toast({
      variant: "destructive",
      title: "Erro ao buscar usuário",
      description: error.message,
    });
    return null;
  }
};

// Manter compatibilidade com código existente
export const findUserByIdentifier = findUser;
