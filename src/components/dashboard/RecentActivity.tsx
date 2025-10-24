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
      const [
        { data: paees },
        { data: peis },
        { data: users }
      ] = await Promise.all([
        supabase
          .from('paees')
          .select('id, created_at, status')
          .order('created_at', { ascending: false })
          .limit(3),
        supabase
          .from('peis')
          .select('id, created_at, status')
          .order('created_at', { ascending: false })
          .limit(3),
        supabase
          .from('users')
          .select('id, name, type, created_at')
          .order('created_at', { ascending: false })
          .limit(3)
      ]);

      const allActivities: Activity[] = [];

      paees?.forEach(paee => {
        allActivities.push({
          id: paee.id,
          type: 'paee',
          title: 'Novo PAEE criado',
          description: `Status: ${paee.status}`,
          timestamp: paee.created_at,
          icon: <FileText className="h-4 w-4 text-brasil-green" />
        });
      });

      peis?.forEach(pei => {
        allActivities.push({
          id: pei.id,
          type: 'pei',
          title: 'Novo PEI elaborado',
          description: `Status: ${pei.status}`,
          timestamp: pei.created_at,
          icon: <GraduationCap className="h-4 w-4 text-blue-500" />
        });
      });

      users?.forEach(user => {
        allActivities.push({
          id: user.id,
          type: 'user',
          title: 'Novo usuário cadastrado',
          description: `${user.name} (${user.type})`,
          timestamp: user.created_at,
          icon: <User className="h-4 w-4 text-purple-500" />
        });
      });

      allActivities.sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );

      setActivities(allActivities.slice(0, 5));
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
