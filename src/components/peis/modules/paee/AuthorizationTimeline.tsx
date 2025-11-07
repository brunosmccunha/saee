import React from 'react';
import { CheckCircle2, XCircle, User, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { AuthorizationHistoryEntry } from '@/hooks/useAuthorizationHistory';

interface AuthorizationTimelineProps {
  history: AuthorizationHistoryEntry[];
  currentAge: number | null;
}

export const AuthorizationTimeline: React.FC<AuthorizationTimelineProps> = ({ 
  history, 
  currentAge 
}) => {
  if (history.length === 0) {
    return (
      <Card className="p-6 text-center text-muted-foreground">
        <p>Nenhuma autorização registrada ainda</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <h3 className="font-semibold text-lg">Histórico de Autorizações</h3>
        {currentAge !== null && (
          <Badge variant="outline">Idade atual: {currentAge} anos</Badge>
        )}
      </div>

      <div className="relative space-y-4">
        {/* Linha vertical do timeline */}
        <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-border" />

        {history.map((entry, index) => (
          <Card 
            key={entry.id}
            className={`relative pl-16 pr-6 py-4 ${
              index === 0 ? 'border-primary bg-primary/5' : ''
            }`}
          >
            {/* Ícone do timeline */}
            <div className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center ${
              entry.authorized 
                ? 'bg-green-500 text-white' 
                : 'bg-red-500 text-white'
            }`}>
              {entry.authorized ? (
                <CheckCircle2 className="h-3 w-3" />
              ) : (
                <XCircle className="h-3 w-3" />
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`font-semibold ${
                      entry.authorized ? 'text-green-700' : 'text-red-700'
                    }`}>
                      {entry.authorized ? '✓ Autorizado' : '✗ Não Autorizado'}
                    </span>
                    
                    {index === 0 && entry.authorized && (
                      <Badge variant="default" className="text-xs">
                        AUTORIZAÇÃO ATUAL
                      </Badge>
                    )}

                    {entry.authorizer_was_minor && (
                      <Badge variant="secondary" className="text-xs">
                        {currentAge !== null && currentAge < 18 
                          ? 'Menor de idade' 
                          : 'Era menor de idade'}
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                    {entry.authorizer_type === 'responsible' ? (
                      <Users className="h-4 w-4" />
                    ) : (
                      <User className="h-4 w-4" />
                    )}
                    <span>
                      {entry.authorizer_type === 'responsible' 
                        ? 'Responsável' 
                        : 'Próprio estudante'
                      }: {entry.authorizer_name}
                    </span>
                  </div>

                  <div className="text-sm text-muted-foreground mt-1">
                    {format(new Date(entry.authorization_date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                    {' · '}
                    <span className="font-medium">
                      {entry.authorizer_was_minor 
                        ? currentAge !== null && currentAge < 18
                          ? `Menor de idade: ${entry.authorizer_age_at_time} anos`
                          : `Era menor de idade: ${entry.authorizer_age_at_time} anos`
                        : `Maior de idade: ${entry.authorizer_age_at_time} anos`}
                    </span>
                  </div>

                  {entry.notes && (
                    <div className="mt-2 p-2 bg-muted rounded text-sm">
                      <p className="text-muted-foreground italic">"{entry.notes}"</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
