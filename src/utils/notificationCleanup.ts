import { supabase } from '@/integrations/supabase/client';

/**
 * Função para deletar notificações relacionadas a um PAEE
 * Deve ser chamada quando:
 * - PAEE é autorizado
 * - PAEE é negado
 * - Nova solicitação é feita
 */
export const deleteAuthorizationNotifications = async (paeeId: string) => {
  try {
    console.log(`[Notifications] 🗑️ Deletando notificações para PAEE ${paeeId}`);
    
    // Primeiro, verificar quantas notificações existem
    const { data: existing, error: countError } = await supabase
      .from('notifications')
      .select('id')
      .eq('document_id', paeeId)
      .eq('document_type', 'paee');
    
    if (countError) {
      console.error('[Notifications] Erro ao contar notificações:', countError);
      throw countError;
    }
    
    const count = existing?.length || 0;
    console.log(`[Notifications] Encontradas ${count} notificações para deletar`);
    
    if (count === 0) {
      console.log('[Notifications] ℹ️ Nenhuma notificação para deletar');
      return true;
    }
    
    // Deletar notificações
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('document_id', paeeId)
      .eq('document_type', 'paee');
    
    if (error) {
      console.error('[Notifications] ❌ Erro ao deletar:', error);
      throw error;
    }
    
    console.log(`[Notifications] ✅ ${count} notificações deletadas com sucesso`);
    return true;
  } catch (error) {
    console.error('[Notifications] ❌ Falha ao deletar notificações:', error);
    return false;
  }
};
