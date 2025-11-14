import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { FileText, User, GraduationCap } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface Activity {
  id: string;
  type: 'paee' | 'pei' | 'user';
  title: string;
  description: string;
  timestamp: string;
  icon: React.ReactNode;
}

const RecentActivity: React.FC = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      // Usar a view materializada otimizada (cache de 5 minutos)
      const { data, error } = await supabase
        .from('recent_activity_summary')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) {
        console.error('Erro ao buscar atividades recentes:', error);
        setLoading(false);
        return;
      }

      const allActivities: Activity[] = (data || []).map(item => {
        if (item.type === 'paee') {
          return {
            id: item.id,
            type: 'paee',
            title: 'Novo PAEE criado',
            description: `Status: ${item.status}`,
            timestamp: item.created_at,
            icon: <FileText className="h-4 w-4 text-brasil-green" />
          };
        } else if (item.type === 'pei') {
          return {
            id: item.id,
            type: 'pei',
            title: 'Novo PEI elaborado',
            description: `Status: ${item.status}`,
            timestamp: item.created_at,
            icon: <GraduationCap className="h-4 w-4 text-blue-500" />
          };
        } else {
          return {
            id: item.id,
            type: 'user',
            title: 'Novo usuário cadastrado',
            description: `${item.name} (${item.user_type})`,
            timestamp: item.created_at,
            icon: <User className="h-4 w-4 text-purple-500" />
          };
        }
      });

      setActivities(allActivities);
    } catch (error) {
      console.error('Erro ao buscar atividades recentes:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="col-span-full">
        <CardHeader>
          <CardTitle>Atividades Recentes</CardTitle>
          <CardDescription>Últimas movimentações no sistema</CardDescription>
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
    <Card className="col-span-full">
      <CardHeader>
        <CardTitle>Atividades Recentes</CardTitle>
        <CardDescription>Últimas movimentações no sistema</CardDescription>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            Nenhuma atividade recente encontrada
          </p>
        ) : (
          <div className="space-y-4">
            {activities.map(activity => (
              <div key={activity.id} className="flex items-start gap-4 pb-4 border-b last:border-0 last:pb-0">
                <div className="p-2 rounded-full bg-muted">
                  {activity.icon}
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium">{activity.title}</p>
                  <p className="text-sm text-muted-foreground">{activity.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(activity.timestamp), { 
                      addSuffix: true, 
                      locale: ptBR 
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentActivity;
