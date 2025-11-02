import React from 'react';
import { Progress } from '@/components/ui/progress';

interface ModuleProgressProps {
  modules: any;
  totalModules: number;
  currentModule: number;
}

export const ModuleProgress: React.FC<ModuleProgressProps> = ({ modules, totalModules, currentModule }) => {
  // Calcula progresso baseado no módulo atual sendo visualizado
  // Para PEI (módulos 7-11): módulo 7 = 1/5, módulo 8 = 2/5, etc.
  const completedCount = currentModule - 6;
  
  const percentage = totalModules > 0 ? (completedCount / totalModules) * 100 : 0;

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">Progresso</span>
        <span className="font-medium">
          {completedCount} de {totalModules} módulos
        </span>
      </div>
      <Progress value={percentage} className="h-2" />
    </div>
  );
};
