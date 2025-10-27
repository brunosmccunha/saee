import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Users, Clock } from 'lucide-react';
import { useModuleContributors } from '@/hooks/useModuleContributors';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface ModuleContributorsProps {
  moduleType: 'pea' | 'rai';
  moduleId: string | undefined;
}

export const ModuleContributors: React.FC<ModuleContributorsProps> = ({ 
  moduleType, 
  moduleId 
}) => {
  const { contributors, loading } = useModuleContributors(moduleType, moduleId);

  if (loading) {
    return (
      <Card>
        <CardContent className="py-4">
          <p className="text-sm text-muted-foreground text-center">
            Carregando colaboradores...
          </p>
        </CardContent>
      </Card>
    );
  }

  if (contributors.length === 0) {
    return null;
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Users className="h-4 w-4" />
          Docentes Participantes
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {contributors.map((contributor, index) => (
            <div
              key={contributor.id}
              className="flex items-center justify-between p-3 border rounded-lg"
            >
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {getInitials(contributor.name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm">{contributor.name}</p>
                    {index === 0 && (
                      <Badge variant="secondary" className="text-xs">
                        Mais recente
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Matrícula: {contributor.identifier}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {format(new Date(contributor.last_edit), "dd/MM/yyyy 'às' HH:mm", { 
                    locale: ptBR 
                  })}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {contributor.edit_count} {contributor.edit_count === 1 ? 'edição' : 'edições'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
