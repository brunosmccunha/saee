
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

/**
 * Finds a user by their identifier (matricula/CPF)
 */
export const findUserByIdentifier = async (identifier: string) => {
  try {
    console.log('Buscando usuário pelo identificador:', identifier);
    
    // ETAPA 1: Buscar o identificador em qualquer vínculo (ativo ou não)
    const { data: bondData, error: bondError } = await supabase
      .from('user_bonds')
      .select('user_id')
      .eq('identifier', identifier)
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
      .eq('identifier', identifier)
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
