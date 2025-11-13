import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  document_type?: 'paee' | 'pei' | 'pea' | 'rai';
  document_id?: string;
  comment_id?: string;
  read: boolean;
  created_at: string;
}

export const useNotifications = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Query otimizada com cache
  const { data: notifications = [], isLoading: loading, refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user?.email) return [];

      const { data: userRecord, error: userError } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user.email)
        .single();

      if (userError || !userRecord) {
        console.warn('Erro ao buscar usuário para notificações:', userError);
        return [];
      }

      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userRecord.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        console.warn('Erro ao buscar notificações:', error);
        return [];
      }

      return data as Notification[];
    },
    staleTime: 10 * 1000, // 10 segundos
    gcTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchInterval: 30 * 1000 // Polling a cada 30s
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  // Real-time subscription
  useEffect(() => {
    const getUserId = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return null;

      const { data: userRecord } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user.email)
        .single();

      return userRecord?.id;
    };

    let channel: ReturnType<typeof supabase.channel> | null = null;

    getUserId().then(userId => {
      if (!userId) return;

      channel = supabase
        .channel('notifications-realtime')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'notifications',
            filter: `user_id=eq.${userId}`
          },
          (payload) => {
            const newNotification = payload.new as Notification;
            
            console.log('[🔔 REALTIME] Nova notificação recebida:', {
              id: newNotification.id,
              title: newNotification.title,
              user_id: newNotification.user_id,
              timestamp: new Date().toISOString()
            });
            
            // Invalidar query para refetch
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
            
            // Toast customizado para diferentes tipos de notificações
            if (newNotification.type === 'discipline_removed' || newNotification.type === 'pea_removed') {
              toast({
                title: newNotification.title,
                description: newNotification.message,
                variant: 'destructive'
              });
            } else if (newNotification.type === 'paee_created') {
              toast({
                title: '📋 ' + newNotification.title,
                description: newNotification.message,
              });
            } else if (newNotification.type === 'pei_created') {
              toast({
                title: '📚 ' + newNotification.title,
                description: newNotification.message,
              });
            } else if (newNotification.type === 'pei_updated') {
              toast({
                title: '✏️ ' + newNotification.title,
                description: newNotification.message,
              });
            } else {
              // Toast padrão
              toast({
                title: newNotification.title,
                description: newNotification.message,
              });
            }
          }
        )
        .subscribe();
    });

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [queryClient, toast]);

  const markAsRead = async (notificationId: string) => {
    try {
      await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', notificationId);

      await queryClient.invalidateQueries({ queryKey: ['notifications'] });
    } catch (error) {
      console.error('Erro ao marcar notificação como lida:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      const { data: userRecord } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user.email)
        .single();

      if (!userRecord) return;

      await supabase
        .from('notifications')
        .update({ read: true })
        .eq('user_id', userRecord.id)
        .eq('read', false);

      await queryClient.invalidateQueries({ queryKey: ['notifications'] });
    } catch (error) {
      console.error('Erro ao marcar todas como lidas:', error);
    }
  };

  return {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    refreshNotifications: refetch
  };
};
