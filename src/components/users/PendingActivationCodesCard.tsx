import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { KeyRound, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { usePendingActivationCodes } from '@/hooks/usePendingActivationCodes';
import { Skeleton } from '@/components/ui/skeleton';

export const PendingActivationCodesCard: React.FC = () => {
  const { pendingCount, loading } = usePendingActivationCodes();
  const navigate = useNavigate();

  if (loading) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <KeyRound className="h-4 w-4" />
            Códigos de Ativação Pendentes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-20 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (pendingCount === 0) {
    return null;
  }

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-medium flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-primary" />
          Códigos de Ativação Pendentes
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-2xl font-bold text-primary">{pendingCount}</p>
            <p className="text-sm text-muted-foreground">
              {pendingCount === 1 ? 'código aguardando' : 'códigos aguardando'} ativação
            </p>
          </div>
          <Button
            onClick={() => navigate('/gerenciar-codigos-ativacao')}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            Ver códigos
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
