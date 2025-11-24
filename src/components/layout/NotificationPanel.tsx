import { useState } from 'react';
import { Bell, Archive, CheckCheck, Clock, Inbox, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useNotifications, NotificationFilter } from '@/hooks/useNotifications';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function NotificationPanel() {
  const [filter, setFilter] = useState<NotificationFilter>('all');
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const { 
    notifications, 
    unreadCount,
    totalCount,
    totalPages,
    loading,
    markAsRead, 
    markAllAsRead,
    archiveNotification,
    unarchiveNotification
  } = useNotifications({ filter, page, pageSize });

  const navigate = useNavigate();

  const handleNotificationClick = (notification: any) => {
    markAsRead(notification.id);

    if (notification.type === 'discipline_removed' || notification.type === 'pea_removed') {
      navigate(`/relatorios?tab=historico&pei=${notification.document_id}`);
      return;
    }

    if (notification.document_type === 'paee') {
      if (notification.type === 'authorization_required') {
        navigate(`/paee-authorization/${notification.document_id}`);
        return;
      }
      
      const authorizationTypes = [
        'authorization_response_pending',
        'authorization_response_received',
        'authorization_confirmed',
        'authorization_cancelled',
        'reauthorization_required',
        'authorization_admin_confirmed',
        'authorization_admin_denied',
        'authorization_pending_confirmation'
      ];
      
      if (authorizationTypes.includes(notification.type)) {
        navigate(`/paees/${notification.document_id}`);
        return;
      }
      
      navigate(`/paee-view/${notification.document_id}`);
      return;
    }

    const routes: Record<string, string> = {
      'pei': `/pei-view/${notification.document_id}`,
      'pea': `/pea-view/${notification.document_id}`,
      'rai': `/rai-view/${notification.document_id}`
    };

    if (notification.document_type && notification.document_id) {
      navigate(routes[notification.document_type] || '/');
    }
  };

  const handleFilterChange = (newFilter: NotificationFilter) => {
    setFilter(newFilter);
    setPage(1);
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notificações
            {unreadCount > 0 && (
              <Badge variant="destructive">{unreadCount}</Badge>
            )}
          </CardTitle>
          <div className="flex gap-2">
            {unreadCount > 0 && filter !== 'archived' && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={markAllAsRead}
              >
                <CheckCheck className="h-4 w-4 mr-2" />
                Marcar todas como lidas
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <Tabs value={filter} onValueChange={(v) => handleFilterChange(v as NotificationFilter)}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="all">
              <Inbox className="h-4 w-4 mr-2" />
              Todas
            </TabsTrigger>
            <TabsTrigger value="unread">
              <Bell className="h-4 w-4 mr-2" />
              Não lidas
            </TabsTrigger>
            <TabsTrigger value="read">
              <CheckCheck className="h-4 w-4 mr-2" />
              Lidas
            </TabsTrigger>
            <TabsTrigger value="last30days">
              <Clock className="h-4 w-4 mr-2" />
              Últimos 30 dias
            </TabsTrigger>
            <TabsTrigger value="archived">
              <Archive className="h-4 w-4 mr-2" />
              Arquivadas
            </TabsTrigger>
          </TabsList>

          <TabsContent value={filter} className="mt-4">
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">
                Carregando notificações...
              </div>
            ) : notifications.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Nenhuma notificação {filter === 'unread' ? 'não lida' : filter === 'archived' ? 'arquivada' : ''}
              </div>
            ) : (
              <>
                <ScrollArea className="h-[500px]">
                  <div className="space-y-2">
                    {notifications.map(notification => {
                      const isAggregated = notification.metadata?.changes_count && notification.metadata.changes_count > 1;
                      
                      return (
                        <div
                          key={notification.id}
                          className={`p-4 rounded-lg border cursor-pointer hover:bg-muted/50 transition-colors ${
                            !notification.read ? 'bg-muted/30 border-primary/30' : 'bg-background'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div 
                              className="flex-1"
                              onClick={() => handleNotificationClick(notification)}
                            >
                              <div className="flex items-start gap-2">
                                {!notification.read && (
                                  <div className="w-2 h-2 bg-primary rounded-full mt-2 shrink-0" />
                                )}
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap mb-1">
                                    <p className="font-medium text-sm">
                                      {notification.title}
                                    </p>
                                    {isAggregated && (
                                      <Badge variant="secondary" className="flex items-center gap-1 h-5">
                                        <Layers className="h-3 w-3" />
                                        <span className="text-xs">{notification.metadata.changes_count} mudanças</span>
                                      </Badge>
                                    )}
                                  </div>
                                  <p className="text-sm text-muted-foreground mb-2">
                                    {notification.message}
                                  </p>
                                  {isAggregated && notification.metadata?.aggregated_notifications && (
                                    <div className="flex flex-wrap gap-1 mb-2">
                                      {notification.metadata.aggregated_notifications.map((agg, idx) => (
                                        <Badge key={idx} variant="outline" className="text-xs px-2 py-0.5">
                                          {agg.module_name || `Módulo ${agg.module}`}
                                        </Badge>
                                      ))}
                                    </div>
                                  )}
                                  <p className="text-xs text-muted-foreground">
                                    {formatDistanceToNow(new Date(notification.created_at), {
                                      addSuffix: true,
                                      locale: ptBR
                                    })}
                                  </p>
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex flex-col gap-1 shrink-0">
                              {filter !== 'archived' && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    archiveNotification(notification.id);
                                  }}
                                  title="Arquivar"
                                >
                                  <Archive className="h-4 w-4" />
                                </Button>
                              )}
                              {filter === 'archived' && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    unarchiveNotification(notification.id);
                                  }}
                                  title="Desarquivar"
                                >
                                  <Inbox className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>

                {totalPages > 1 && (
                  <div className="flex items-center justify-between mt-4 pt-4 border-t">
                    <div className="text-sm text-muted-foreground">
                      Mostrando {((page - 1) * pageSize) + 1} - {Math.min(page * pageSize, totalCount)} de {totalCount} notificações
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                      >
                        Anterior
                      </Button>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                          const pageNum = page <= 3 ? i + 1 : page + i - 2;
                          if (pageNum > totalPages) return null;
                          return (
                            <Button
                              key={pageNum}
                              variant={pageNum === page ? "default" : "outline"}
                              size="sm"
                              onClick={() => setPage(pageNum)}
                            >
                              {pageNum}
                            </Button>
                          );
                        })}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                      >
                        Próxima
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
