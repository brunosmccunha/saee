
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, User, Book, CheckSquare, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ActivityItem {
  id: string;
  type: 'pei' | 'user' | 'course' | 'demand';
  action: string;
  subject: string;
  user: string;
  timestamp: string;
}

const activities: ActivityItem[] = [
  {
    id: '1',
    type: 'pei',
    action: 'criou',
    subject: 'PEI para João Silva',
    user: 'Ana Professora',
    timestamp: '2 horas atrás'
  },
  {
    id: '2',
    type: 'user',
    action: 'adicionou',
    subject: 'usuário Maria Santos',
    user: 'Admin Sistema',
    timestamp: 'Ontem às 14:30'
  },
  {
    id: '3',
    type: 'demand',
    action: 'fechou',
    subject: 'demanda de materiais adaptados',
    user: 'Coordenação Inclusão',
    timestamp: 'Ontem às 10:15'
  },
  {
    id: '4',
    type: 'course',
    action: 'atualizou',
    subject: 'curso de Engenharia Civil',
    user: 'Depto. Acadêmico',
    timestamp: '3 dias atrás'
  },
  {
    id: '5',
    type: 'pei',
    action: 'modificou',
    subject: 'PEI para Carlos Mendes',
    user: 'Prof. Educação Especial',
    timestamp: '5 dias atrás'
  }
];

const getActivityIcon = (type: string) => {
  switch (type) {
    case 'pei':
      return <FileText className="h-4 w-4" />;
    case 'user':
      return <User className="h-4 w-4" />;
    case 'course':
      return <Book className="h-4 w-4" />;
    case 'demand':
      return <CheckSquare className="h-4 w-4" />;
    default:
      return <Clock className="h-4 w-4" />;
  }
};

const getActivityColor = (type: string) => {
  switch (type) {
    case 'pei':
      return 'bg-brasil-green text-white';
    case 'user':
      return 'bg-blue-500 text-white';
    case 'course':
      return 'bg-purple-500 text-white';
    case 'demand':
      return 'bg-amber-500 text-white';
    default:
      return 'bg-gray-500 text-white';
  }
};

const RecentActivity: React.FC = () => {
  return (
    <Card className="col-span-full">
      <CardHeader>
        <CardTitle>Atividades Recentes</CardTitle>
        <CardDescription>Últimas ações realizadas no sistema</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div key={activity.id} className="flex items-start gap-4">
              <div className={cn("p-2 rounded-full", getActivityColor(activity.type))}>
                {getActivityIcon(activity.type)}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">
                  <span className="font-semibold">{activity.user}</span> {activity.action} {activity.subject}
                </p>
                <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default RecentActivity;
