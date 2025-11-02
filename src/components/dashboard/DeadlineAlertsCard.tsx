import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Clock, CheckCircle2, Eye } from 'lucide-react';
import { useDeadlineAlerts } from '@/hooks/useDeadlineAlerts';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';

export function DeadlineAlertsCard() {
  const { alerts, loading } = useDeadlineAlerts();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [filteredAlerts, setFilteredAlerts] = useState<any[]>([]);

  useEffect(() => {
    const filterAlertsByUser = async () => {
      if (!user?.email || !alerts.length) {
        setFilteredAlerts(alerts);
        return;
      }

      const { data: userData } = await supabase
        .from('users')
        .select('id, type')
        .eq('email', user.email)
        .single();

      if (!userData) {
        setFilteredAlerts(alerts);
        return;
      }

      // Estudantes e responsáveis veem apenas alertas relacionados a eles
      if (userData.type === 'Estudante' || userData.type === 'Responsável') {
        const userAlerts = alerts.filter(alert => 
          alert.responsavel_id === userData.id
        );
        setFilteredAlerts(userAlerts);
      } else {
        // Outros usuários veem todos os alertas
        setFilteredAlerts(alerts);
      }
    };

    filterAlertsByUser();
  }, [alerts, user?.email]);

  const getAlertColor = (diasAteVencimento: number) => {
    if (diasAteVencimento < 0) return 'destructive';
    if (diasAteVencimento <= 3) return 'default';
    return 'secondary';
  };

  const getAlertIcon = (diasAteVencimento: number) => {
    if (diasAteVencimento < 0) return AlertTriangle;
    if (diasAteVencimento <= 3) return Clock;
    return CheckCircle2;
  };

  const formatDate = (date: string) => {
    try {
      return format(new Date(date), "dd/MM/yyyy", { locale: ptBR });
    } catch {
      return date;
    }
  };

  const handleViewAlert = (alert: any) => {
    if (alert.tipo === 'PEA') {
      navigate(`/pea-modules/${alert.registro_id}`);
    } else if (alert.tipo === 'RAI') {
      navigate(`/rai-modules/${alert.registro_id}`);
    }
  };

  // Mostrar apenas os 5 mais urgentes
  const urgentAlerts = filteredAlerts
    .sort((a, b) => (a.dias_ate_vencimento || 0) - (b.dias_ate_vencimento || 0))
    .slice(0, 5);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5" />
          Alertas de Prazos
        </CardTitle>
        <CardDescription>
          Acompanhe os prazos de PEAs e RAIs
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        {loading ? (
          <div className="text-center py-8 text-muted-foreground">
            Carregando alertas...
          </div>
        ) : urgentAlerts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <CheckCircle2 className="h-12 w-12 mx-auto mb-2 text-green-500 opacity-50" />
            <p>Nenhum alerta de prazo no momento</p>
          </div>
        ) : (
          <div className="space-y-3">
            {urgentAlerts.map((alert) => {
              const Icon = getAlertIcon(alert.dias_ate_vencimento || 0);
              
              return (
                <div
                  key={alert.id}
                  className="flex items-start gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <Icon className="h-5 w-5 mt-0.5 shrink-0" />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant={getAlertColor(alert.dias_ate_vencimento || 0)}>
                        {alert.tipo}
                      </Badge>
                      <span className="text-sm font-medium">
                        Vence em: {formatDate(alert.prazo_vencimento)}
                      </span>
                    </div>
                    
                    {alert.dias_ate_vencimento !== null && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {alert.dias_ate_vencimento < 0
                          ? `Vencido há ${Math.abs(alert.dias_ate_vencimento)} dia(s)`
                          : alert.dias_ate_vencimento === 0
                          ? 'Vence hoje!'
                          : `${alert.dias_ate_vencimento} dia(s) restante(s)`}
                      </p>
                    )}
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleViewAlert(alert)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
