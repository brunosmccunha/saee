
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { checkPasswordLeak } from '@/lib/passwordLeakCheck';

export const usePasswordChange = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const changePassword = async (currentPassword: string, newPassword: string, confirmPassword: string) => {
    setLoading(true);
    
    try {
      // Validações básicas
      if (!currentPassword || !newPassword || !confirmPassword) {
        throw new Error('Todos os campos são obrigatórios');
      }

      if (newPassword !== confirmPassword) {
        throw new Error('As senhas não coincidem');
      }

      if (newPassword.length < 8) {
        throw new Error('A nova senha deve ter pelo menos 8 caracteres');
      }

      // Verificar se senha está em vazamentos de dados públicos
      const leakCheck = await checkPasswordLeak(newPassword);
      
      if (leakCheck.isLeaked) {
        throw new Error(
          `Esta senha foi encontrada ${leakCheck.count.toLocaleString('pt-BR')} vezes em vazamentos de dados públicos. ` +
          `Por favor, escolha uma senha diferente e mais segura.`
        );
      }

      // Verificar se o usuário está autenticado
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user?.email) {
        throw new Error('Usuário não encontrado ou não autenticado');
      }

      // Verificar a senha atual fazendo uma nova autenticação
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });

      if (signInError) {
        throw new Error('A senha atual está incorreta');
      }

      // Alterar a senha
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (updateError) {
        // Tratar erros específicos do Supabase
        if (updateError.message.includes('same_password') || updateError.message.includes('New password should be different')) {
          throw new Error('A nova senha deve ser diferente da senha atual');
        } else if (updateError.message.includes('Password should be at least')) {
          throw new Error('A senha deve ter pelo menos 6 caracteres');
        } else if (updateError.message.includes('weak_password')) {
          throw new Error('A senha é muito fraca. Use uma combinação de letras, números e símbolos');
        } else {
          throw new Error(`Erro ao alterar a senha: ${updateError.message}`);
        }
      }

      toast({
        title: "Senha alterada",
        description: "Sua senha foi alterada com sucesso.",
      });

      return true;
    } catch (error: any) {
      console.error('Erro ao alterar senha:', error);
      toast({
        variant: "destructive",
        title: "Erro ao alterar senha",
        description: error.message,
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    changePassword,
    loading
  };
};
