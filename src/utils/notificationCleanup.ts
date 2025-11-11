import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/lib/logger';

/**
 * Função para deletar notificações relacionadas a um PAEE
 * Deve ser chamada quando:
 * - PAEE é autorizado
 * - PAEE é negado
 * - Nova solicitação é feita
 */
export const deleteAuthorizationNotifications = async (paeeId: string) => {
  try {
    logger.debug(`[Notifications] 🗑️ Deletando notificações para PAEE ${paeeId}`);
    
    // Primeiro, verificar quantas notificações existem
    const { data: existing, error: countError } = await supabase
      .from('notifications')
      .select('id')
      .eq('document_id', paeeId)
      .eq('document_type', 'paee');
    
    if (countError) {
      logger.error('[Notifications] Erro ao contar notificações:', countError);
      throw countError;
    }
    
    const count = existing?.length || 0;
    logger.debug(`[Notifications] Encontradas ${count} notificações para deletar`);
    
    if (count === 0) {
      logger.debug('[Notifications] ℹ️ Nenhuma notificação para deletar');
      return true;
    }
    
    // Deletar notificações
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('document_id', paeeId)
      .eq('document_type', 'paee');
    
    if (error) {
      logger.error('[Notifications] ❌ Erro ao deletar:', error);
      throw error;
    }
    
    logger.debug(`[Notifications] ✅ ${count} notificações deletadas com sucesso`);
    return true;
  } catch (error) {
    logger.error('[Notifications] ❌ Falha ao deletar notificações:', error);
    return false;
  }
};
