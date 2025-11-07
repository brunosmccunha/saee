import { supabase } from '@/integrations/supabase/client';

/**
 * FASE 1: Função para deletar notificações de autorização antigas/obsoletas
 * Deve ser chamada quando:
 * - PAEE é autorizado
 * - PAEE é negado
 * - Nova solicitação é feita
 */
export const deleteAuthorizationNotifications = async (paeeId: string) => {
  try {
    console.log(`[Notifications] Deleting old authorization notifications for PAEE ${paeeId}`);
    
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('document_id', paeeId)
      .eq('document_type', 'paee')
      .eq('type', 'authorization_required');
    
    if (error) {
      console.error('[Notifications] Error deleting notifications:', error);
      throw error;
    }
    
    console.log(`[Notifications] ✅ Successfully deleted old notifications for PAEE ${paeeId}`);
    return true;
  } catch (error) {
    console.error('[Notifications] ❌ Failed to delete notifications:', error);
    return false;
  }
};
