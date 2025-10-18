import React from 'react';
import { Progress } from '@/components/ui/progress';

interface ModuleProgressProps {
  modules: any;
  totalModules: number;
}

export const ModuleProgress: React.FC<ModuleProgressProps> = ({ modules, totalModules }) => {
  const completedCount = Object.values(modules?.modules || {}).filter(
    (module: any) => module.completed
  ).length;
  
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
