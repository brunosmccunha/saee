import React from 'react';
import { Progress } from '@/components/ui/progress';

interface ModuleProgressProps {
  modules: any;
  totalModules: number;
  currentModule: number;
  startModule?: number;
}

export const ModuleProgress: React.FC<ModuleProgressProps> = ({ modules, totalModules, currentModule, startModule = 1 }) => {
  // Calcula progresso baseado no módulo atual sendo visualizado
  // startModule: módulo inicial (1 para PAEE, 7 para PEI)
  const completedCount = currentModule - startModule + 1;
  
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
