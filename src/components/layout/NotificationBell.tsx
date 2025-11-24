import { Bell, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useNotifications } from '@/hooks/useNotifications';
import { useNavigate } from 'react-router-dom';
import { ScrollArea } from '@/components/ui/scroll-area';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function NotificationBell() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const navigate = useNavigate();

  const handleNotificationClick = (notification: any) => {
    markAsRead(notification.id);

    // Notificações de remoção de disciplinas: redirecionar para histórico
    if (notification.type === 'discipline_removed' || notification.type === 'pea_removed') {
      navigate(`/relatorios?tab=historico&pei=${notification.document_id}`);
      return;
    }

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

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between p-2 border-b">
          <p className="font-semibold">Notificações</p>
          {unreadCount > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={markAllAsRead}
              className="text-xs h-auto py-1"
            >
              Marcar todas como lidas
            </Button>
          )}
        </div>

        <ScrollArea className="h-[400px]">
          {notifications.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground">
              Nenhuma notificação
            </div>
          ) : (
            notifications.map(notification => {
              const isAggregated = notification.metadata?.changes_count && notification.metadata.changes_count > 1;
              
              return (
                <DropdownMenuItem
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className={`p-3 cursor-pointer ${!notification.read ? 'bg-muted/50' : ''}`}
                >
                  <div className="flex flex-col gap-1 w-full">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium text-sm flex-1">{notification.title}</p>
                      {isAggregated && (
                        <Badge variant="secondary" className="flex items-center gap-1 h-5 shrink-0">
                          <Layers className="h-3 w-3" />
                          <span className="text-xs">{notification.metadata.changes_count}</span>
                        </Badge>
                      )}
                      {!notification.read && (
                        <div className="w-2 h-2 bg-primary rounded-full mt-1 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {notification.message}
                    </p>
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
                </DropdownMenuItem>
              );
            })
          )}
        </ScrollArea>
        
        <div className="p-2 border-t">
          <Button 
            variant="outline" 
            size="sm" 
            className="w-full"
            onClick={() => navigate('/notifications')}
          >
            Ver todas as notificações
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
