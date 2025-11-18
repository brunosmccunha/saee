import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useEffect } from 'react';

export type NotificationFilter = 'all' | 'unread' | 'read' | 'last30days' | 'archived';

export interface NotificationFilters {
  filter: NotificationFilter;
  page: number;
  pageSize: number;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  archived: boolean;
  created_at: string;
  document_type: string | null;
  document_id: string | null;
  comment_id: string | null;
}

export const useNotifications = (filters: NotificationFilters = { filter: 'all', page: 1, pageSize: 50 }) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Query otimizada com cache e filtros
  const { data: paginatedData, isLoading: loading, refetch } = useQuery({
    queryKey: ['notifications', filters],
    queryFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user?.email) return { notifications: [], totalCount: 0 };

      const { data: userRecord, error: userError } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user.email)
        .single();

      if (userError || !userRecord) {
        console.warn('Erro ao buscar usuário para notificações:', userError);
        return { notifications: [], totalCount: 0 };
      }

      // Construir query base
      let query = supabase
        .from('notifications')
        .select('*', { count: 'exact' })
        .eq('user_id', userRecord.id);

      // Aplicar filtros
      switch (filters.filter) {
        case 'unread':
          query = query.eq('read', false).eq('archived', false);
          break;
        case 'read':
          query = query.eq('read', true).eq('archived', false);
          break;
        case 'last30days':
          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
          query = query
            .gte('created_at', thirtyDaysAgo.toISOString())
            .eq('archived', false);
          break;
        case 'archived':
          query = query.eq('archived', true);
          break;
        default: // 'all'
          query = query.eq('archived', false);
      }

      // Aplicar ordenação e paginação
      const from = (filters.page - 1) * filters.pageSize;
      const to = from + filters.pageSize - 1;

      query = query
        .order('created_at', { ascending: false })
        .range(from, to);

      const { data, error, count } = await query;

      if (error) {
        console.warn('Erro ao buscar notificações:', error);
        return { notifications: [], totalCount: 0 };
      }

      return { 
        notifications: (data as Notification[]) || [], 
        totalCount: count || 0 
      };
    },
    staleTime: 10 * 1000,
    gcTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchInterval: 30 * 1000
  });

  const notifications = paginatedData?.notifications || [];
  const totalCount = paginatedData?.totalCount || 0;
  const totalPages = Math.ceil(totalCount / filters.pageSize);

  // Contar apenas não lidas e não arquivadas para o badge
  const { data: unreadData } = useQuery({
    queryKey: ['notifications-unread-count'],
    queryFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user?.email) return 0;

      const { data: userRecord } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user.email)
        .single();

      if (!userRecord) return 0;

      const { count } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userRecord.id)
        .eq('read', false)
        .eq('archived', false);

      return count || 0;
    },
    staleTime: 10 * 1000,
    refetchInterval: 30 * 1000
  });

  const unreadCount = unreadData || 0;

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
            const newNotification = payload.new as any;
            
            console.log('[🔔 REALTIME] Nova notificação recebida:', {
              id: newNotification.id,
              title: newNotification.title,
              timestamp: new Date().toISOString()
            });
            
            // Invalidar ambas as queries
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
            queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] });
            
            // Toast customizado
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
            } else {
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
  }, [toast, queryClient]);

  const markAsRead = async (notificationId: string) => {
    await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', notificationId);
    
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
    queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] });
  };

  const markAllAsRead = async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user?.email) return;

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
      .eq('read', false)
      .eq('archived', false);

    queryClient.invalidateQueries({ queryKey: ['notifications'] });
    queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] });
  };

  const archiveNotification = async (notificationId: string) => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user?.email) return;

    const { data: userRecord } = await supabase
      .from('users')
      .select('id')
      .eq('email', userData.user.email)
      .single();

    if (!userRecord) return;

    await supabase
      .from('notifications')
      .update({ 
        archived: true,
        archived_at: new Date().toISOString(),
        archived_by: userRecord.id
      })
      .eq('id', notificationId);

    queryClient.invalidateQueries({ queryKey: ['notifications'] });
  };

  const unarchiveNotification = async (notificationId: string) => {
    await supabase
      .from('notifications')
      .update({ 
        archived: false,
        archived_at: null,
        archived_by: null
      })
      .eq('id', notificationId);

    queryClient.invalidateQueries({ queryKey: ['notifications'] });
  };

  return { 
    notifications, 
    unreadCount,
    totalCount,
    totalPages,
    currentPage: filters.page,
    loading, 
    markAsRead, 
    markAllAsRead,
    archiveNotification,
    unarchiveNotification,
    refreshNotifications: refetch
  };
};

