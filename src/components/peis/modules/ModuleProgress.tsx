import React from 'react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle } from 'lucide-react';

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

  // Verificar módulos vazios
  const getModuleStatus = (moduleNumber: number) => {
    const moduleData = modules?.modules?.[moduleNumber]?.data;
    const isEmpty = !moduleData || Object.keys(moduleData).length === 0;
    return isEmpty;
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">Progresso</span>
        <span className="font-medium">
          {completedCount} de {totalModules} módulos
        </span>
      </div>
      <Progress value={percentage} className="h-2" />
      
      {/* Indicadores de módulos vazios */}
      <div className="flex flex-wrap gap-2">
        {[...Array(totalModules)].map((_, index) => {
          const moduleNumber = startModule + index;
          const isEmpty = getModuleStatus(moduleNumber);
          const isCurrent = moduleNumber === currentModule;
          
          if (!isEmpty) return null; // Só mostrar módulos vazios
          
          return (
            <Badge 
              key={moduleNumber}
              variant={isCurrent ? "default" : "destructive"}
              className="text-xs"
            >
              <AlertTriangle className="mr-1 h-3 w-3" />
              Módulo {moduleNumber} vazio
            </Badge>
          );
        })}
      </div>
    </div>
  );
};
