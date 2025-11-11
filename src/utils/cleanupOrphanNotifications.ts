import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/lib/logger';

/**
 * Limpa notificações de autorização que apontam para PAEEs inexistentes
 * Deve rodar ao fazer login ou periodicamente
 */
export const cleanupOrphanNotifications = async () => {
  try {
    logger.debug('[Cleanup] Iniciando limpeza de notificações órfãs...');
    
    // Buscar todas as notificações de autorização
    const { data: notifications } = await supabase
      .from('notifications')
      .select('id, document_id')
      .eq('document_type', 'paee')
      .eq('type', 'authorization_required');
    
    if (!notifications || notifications.length === 0) {
      logger.debug('[Cleanup] Nenhuma notificação de autorização encontrada');
      return;
    }
    
    // Buscar PAEEs existentes
    const paeeIds = notifications
      .map(n => n.document_id)
      .filter(Boolean) as string[];
    
    const { data: existingPaees } = await supabase
      .from('paees')
      .select('id')
      .in('id', paeeIds);
    
    const existingIds = new Set(existingPaees?.map(p => p.id) || []);
    
    // Identificar notificações órfãs
    const orphanNotifications = notifications.filter(
      n => n.document_id && !existingIds.has(n.document_id)
    );
    
    if (orphanNotifications.length === 0) {
      logger.debug('[Cleanup] ✅ Nenhuma notificação órfã encontrada');
      return;
    }
    
    logger.debug(`[Cleanup] 🗑️ Removendo ${orphanNotifications.length} notificações órfãs...`);
    
    // Deletar notificações órfãs
    const { error } = await supabase
      .from('notifications')
      .delete()
      .in('id', orphanNotifications.map(n => n.id));
    
    if (error) throw error;
    
    logger.debug(`[Cleanup] ✅ ${orphanNotifications.length} notificações órfãs removidas`);
    return orphanNotifications.length;
  } catch (error) {
    logger.error('[Cleanup] ❌ Erro na limpeza:', error);
    return 0;
  }
};
