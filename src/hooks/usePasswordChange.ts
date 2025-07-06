
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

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

      // Primeiro, verificar se a senha atual está correta tentando fazer login
      const { data: user } = await supabase.auth.getUser();
      if (!user?.user?.email) {
        throw new Error('Usuário não encontrado');
      }

      // Tentar fazer login com a senha atual para verificar se está correta
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.user.email,
        password: currentPassword,
      });

      if (signInError) {
        throw new Error('A senha atual está incorreta');
      }

      // Se chegou até aqui, a senha atual está correta, então pode alterar
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (updateError) {
        // Tratar erros específicos do Supabase de forma mais amigável
        if (updateError.message.includes('Password should contain at least one character')) {
          throw new Error('A senha deve conter pelo menos: uma letra minúscula, uma maiúscula, um número e um caractere especial');
        } else if (updateError.message.includes('weak_password')) {
          throw new Error('A senha é muito fraca. Use uma combinação de letras, números e símbolos');
        } else {
          throw new Error('Erro ao alterar a senha. Tente novamente');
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
