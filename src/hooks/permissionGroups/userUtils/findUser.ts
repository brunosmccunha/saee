
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

/**
 * Finds a user by their identifier (matricula/CPF)
 */
export const findUserByIdentifier = async (identifier: string) => {
  const { toast } = useToast();
  
  try {
    console.log('Buscando usuário pelo identificador:', identifier);
    
    // Buscar o usuário pelo identificador (matrícula/CPF)
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('identifier', identifier)
      .maybeSingle();
    
    if (userError) {
      throw userError;
    }
    
    if (userData) {
      console.log('Usuário encontrado:', userData);
      return {
        id: userData.id,
        name: userData.name,
        identifier: userData.identifier,
        email: userData.email
      };
    }
    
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
