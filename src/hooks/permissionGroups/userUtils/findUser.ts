import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

/**
 * Finds a user by their identifier (matricula/CPF) or name
 * Returns a single user for identifier search, or an array for name search
 */
export const findUser = async (searchTerm: string) => {
  try {
    const trimmedSearch = searchTerm.trim();
    console.log('Buscando usuário:', trimmedSearch);
    
    // Detectar se é busca por nome (contém letras)
    const isNameSearch = /[a-zA-ZÀ-ÿ]/.test(trimmedSearch);
    
    if (isNameSearch) {
      // BUSCA POR NOME - retorna array de usuários
      console.log('Buscando por nome...');
      
      const { data: users, error } = await supabase
        .from('users')
        .select('*')
        .ilike('name', `%${trimmedSearch}%`)
        .order('name')
        .limit(10);
      
      if (error) {
        console.error('Erro ao buscar por nome:', error);
        throw error;
      }
      
      if (users && users.length > 0) {
        console.log(`${users.length} usuário(s) encontrado(s) por nome`);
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
      console.log('Buscando por identificador...');
      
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
        console.log('Vínculo encontrado, buscando usuário:', bondData.user_id);
        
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
          console.log('Usuário encontrado via vínculo:', userData);
          return userData;
        }
      }
      
      // ETAPA 2: Fallback - buscar diretamente na tabela users
      console.log('Vínculo não encontrado, buscando na tabela users...');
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
        console.log('Usuário encontrado na tabela users:', userData);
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
