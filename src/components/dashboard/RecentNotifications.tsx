import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useNotifications } from '@/hooks/useNotifications';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Bell, Layers } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';

const RecentNotifications: React.FC = () => {
  const { notifications, loading, markAsRead } = useNotifications();
  const navigate = useNavigate();

  const recentNotifications = notifications.slice(0, 5);

  const handleNotificationClick = (notification: any) => {
    markAsRead(notification.id);
    
    // Notificações relacionadas a autorizações de PAEE
    if (notification.document_type === 'paee') {
      // Para responsáveis: ir para página de autorização
      if (notification.type === 'authorization_required') {
        navigate(`/paee-authorization/${notification.document_id}`);
        return;
      }
      
      // Para administradores: ir para módulo 2 (continuar preenchimento)
      const authorizationTypes = [
        'authorization_response_pending',
        'authorization_response_received',
        'authorization_confirmed',
        'authorization_cancelled',
        'reauthorization_required'
      ];
      
      if (authorizationTypes.includes(notification.type)) {
        navigate(`/paees/${notification.document_id}`);
        return;
      }
      
      // Outros tipos de notificação de PAEE: ir para visualização
      navigate(`/paee-view/${notification.document_id}`);
      return;
    }
    
    // Rotas normais para outros tipos de documentos
    const routes: Record<string, string> = {
      'pei': `/pei-view/${notification.document_id}`,
      'pea': `/pea-view/${notification.document_id}`,
      'rai': `/rai-view/${notification.document_id}`
    };

    if (notification.document_type && notification.document_id) {
      navigate(routes[notification.document_type] || '/');
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Notificações Recentes</CardTitle>
          <CardDescription>Suas últimas notificações</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notificações Recentes</CardTitle>
        <CardDescription>Suas últimas notificações</CardDescription>
      </CardHeader>
      <CardContent>
        {recentNotifications.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            Nenhuma notificação recente
          </p>
        ) : (
          <div className="space-y-4">
            {recentNotifications.map(notification => {
              const isAggregated = notification.metadata?.changes_count && notification.metadata.changes_count > 1;
              
              return (
                <div 
                  key={notification.id} 
                  className="flex items-start gap-4 pb-4 border-b last:border-0 last:pb-0 cursor-pointer hover:bg-muted/50 p-2 rounded transition-colors"
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="p-2 rounded-full bg-muted">
                    <Bell className={`h-4 w-4 ${!notification.read ? 'text-primary' : 'text-muted-foreground'}`} />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium">{notification.title}</p>
                      <div className="flex items-center gap-2 shrink-0">
                        {isAggregated && (
                          <Badge variant="secondary" className="flex items-center gap-1 h-5">
                            <Layers className="h-3 w-3" />
                            <span className="text-xs">{notification.metadata.changes_count}</span>
                          </Badge>
                        )}
                        {!notification.read && (
                          <div className="w-2 h-2 bg-primary rounded-full" />
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{notification.message}</p>
                    {isAggregated && notification.metadata?.aggregated_notifications && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {notification.metadata.aggregated_notifications.slice(0, 3).map((agg, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs px-2 py-0">
                            Módulo {agg.module}
                          </Badge>
                        ))}
                        {notification.metadata.aggregated_notifications.length > 3 && (
                          <Badge variant="outline" className="text-xs px-2 py-0">
                            +{notification.metadata.aggregated_notifications.length - 3}
                          </Badge>
                        )}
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
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentNotifications;
