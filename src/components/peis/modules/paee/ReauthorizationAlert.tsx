import React from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';

interface ReauthorizationAlertProps {
  lastAuthAge: number;
  currentAge: number;
  onConfirmPrevious: () => void;
  onNewDecision: () => void;
}

export const ReauthorizationAlert: React.FC<ReauthorizationAlertProps> = ({
  lastAuthAge,
  currentAge,
  onConfirmPrevious,
  onNewDecision,
}) => {
  return (
    <Alert className="border-blue-500 bg-blue-50 dark:bg-blue-950/20">
      <AlertCircle className="h-5 w-5 text-blue-600" />
      <AlertDescription>
        <div className="space-y-3">
          <p className="font-semibold text-blue-900 dark:text-blue-100 text-base">
            🎂 Mudança de situação detectada!
          </p>
          <div className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
            <p>
              Quando a última autorização foi dada, você tinha <strong>{lastAuthAge} anos</strong>.
            </p>
            <p>
              Agora você tem <strong>{currentAge} anos</strong> e é <strong>maior de idade</strong>.
            </p>
            <p className="mt-2">
              Como você atingiu a maioridade, você pode confirmar a autorização anterior 
              dada pelo seu responsável ou fazer uma nova avaliação pessoalmente.
            </p>
          </div>
          <div className="flex gap-2 flex-wrap mt-4">
            <Button 
              size="sm" 
              onClick={onConfirmPrevious}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Confirmar Autorização Anterior
            </Button>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={onNewDecision}
              className="border-blue-600 text-blue-700 hover:bg-blue-50"
            >
              Fazer Nova Avaliação
            </Button>
          </div>
        </div>
      </AlertDescription>
    </Alert>
  );
};
