import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { checkPasswordLeak } from '@/lib/passwordLeakCheck';

export const useFirstAccessPasswordChange = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const changePasswordFirstAccess = async (newPassword: string, confirmPassword: string, userEmail: string) => {
    setLoading(true);
    console.log('🔐 [useFirstAccessPasswordChange] Iniciando...');
    
    try {
      // Validações
      if (!newPassword || !confirmPassword) {
        throw new Error('Todos os campos são obrigatórios');
      }

      if (newPassword !== confirmPassword) {
        throw new Error('As senhas não coincidem');
      }

      if (newPassword.length < 8) {
        throw new Error('A nova senha deve ter pelo menos 8 caracteres');
      }

      // Verificar vazamento
      console.log('🔍 [useFirstAccessPasswordChange] Verificando vazamento de senha...');
      const leakCheck = await checkPasswordLeak(newPassword);
      
      if (leakCheck.isLeaked) {
        throw new Error(
          `Esta senha foi encontrada ${leakCheck.count.toLocaleString('pt-BR')} vezes em vazamentos de dados públicos. ` +
          `Por favor, escolha uma senha diferente e mais segura.`
        );
      }

      // 1️⃣ PRIMEIRO: Atualizar flag no banco (ANTES de updateUser para evitar deadlock)
      console.log('💾 [useFirstAccessPasswordChange] Atualizando flag no banco...');
      
      // Buscar ID do usuário autenticado para respeitar RLS policy
      const { data: { user: authUser } } = await supabase.auth.getUser();
      
      if (!authUser) {
        console.error('❌ [useFirstAccessPasswordChange] Usuário não autenticado');
        throw new Error('Usuário não autenticado');
      }

      const { error: flagError } = await supabase
        .from('users')
        .update({ 
          force_password_change: false,
          last_password_reset: new Date().toISOString()
        })
        .eq('id', authUser.id);  // Usar ID ao invés de email para respeitar RLS
      
      if (flagError) {
        console.error('❌ [useFirstAccessPasswordChange] Erro ao atualizar flag:', flagError);
        throw new Error('Erro ao atualizar configurações de usuário');
      }

      console.log('✅ [useFirstAccessPasswordChange] Flag atualizada com sucesso');

      // 2️⃣ DEPOIS: Atualizar senha (agora flag já está atualizada no DB)
      console.log('🔄 [useFirstAccessPasswordChange] Atualizando senha...');
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (updateError) {
        console.error('❌ [useFirstAccessPasswordChange] Erro ao atualizar senha:', updateError);
        throw new Error(`Erro ao alterar a senha: ${updateError.message}`);
      }

      console.log('✅ [useFirstAccessPasswordChange] Senha atualizada');

      toast({
        title: "Senha alterada com sucesso!",
        description: "Você será redirecionado para o dashboard."
      });

      return true;
    } catch (error: any) {
      console.error('❌ [useFirstAccessPasswordChange] Erro:', error);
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
    changePasswordFirstAccess,
    loading
  };
};
