import React from 'react';
import { CheckCircle2, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { useIsMobile } from '@/hooks/use-mobile';

interface ModuleItem {
  number: number;
  title: string;
  completed: boolean;
}

interface ModuleSidebarProps {
  currentModule: number;
  onModuleChange: (module: number) => void;
  modules: any;
  type: 'paee' | 'pei' | 'pea' | 'rai';
  canAccessModule?: (moduleNumber: number) => boolean;
}

const paeeModules: ModuleItem[] = [
  { number: 1, title: 'Informações educacionais atuais', completed: false },
  { number: 2, title: 'Autorização para avaliação', completed: false },
  { number: 3, title: 'Dados pessoais do estudante', completed: false },
  { number: 4, title: 'Dados pessoais da família', completed: false },
  { number: 5, title: 'Escolarização prévia (família)', completed: false },
  { number: 6, title: 'Escolarização (instituição)', completed: false }
];

const peiModules: ModuleItem[] = [
  { number: 7, title: 'Etapas para elaboração do PEI', completed: false },
  { number: 8, title: 'Componentes curriculares', completed: false },
  { number: 9, title: 'Equipe para elaboração', completed: false },
  { number: 10, title: 'Caracterização do estudante', completed: false },
  { number: 11, title: 'Plano Educacional Individualizado', completed: false }
];

export const ModuleSidebar: React.FC<ModuleSidebarProps> = ({
  currentModule,
  onModuleChange,
  modules,
  type,
  canAccessModule
}) => {
  const isMobile = useIsMobile();
  const modulesList = type === 'paee' ? paeeModules : type === 'pei' ? peiModules : type === 'pea' ? [{ number: 1, title: 'Plano de ensino adaptado', completed: false }] : [{ number: 1, title: 'Relatório de avaliação', completed: false }];
  
  const getCompletionStatus = (moduleNumber: number) => {
    if (type === 'paee' || type === 'pei') {
      // Para PAEE e PEI, modules tem estrutura { modules: { [key]: ... } }
      return modules?.modules?.[moduleNumber]?.completed || false;
    } else {
      // Para PEA e RAI, modules é um array
      if (!modules || !Array.isArray(modules)) return false;
      const module = modules.find((m: any) => m.module_number === moduleNumber);
      return module?.completed || false;
    }
  };

  return (
    <div className="space-y-1.5 sm:space-y-2">
      <div className={`px-2 sm:px-3 py-1.5 sm:py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider ${isMobile ? 'text-[10px]' : ''}`}>
        {type === 'paee' ? 'PAEE' : type === 'pei' ? 'PEI' : type === 'pea' ? 'PEA' : 'RAI'}
      </div>
      
      {modulesList.map((module) => {
        const isCompleted = getCompletionStatus(module.number);
        const isActive = currentModule === module.number;
        const canAccess = canAccessModule ? canAccessModule(module.number) : true;
        
        return (
          <button
            type="button"
            key={module.number}
            onClick={() => canAccess && onModuleChange(module.number)}
            disabled={!canAccess}
            className={cn(
              "w-full flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-md transition-colors",
              isMobile ? "text-xs" : "text-sm",
              !canAccess && "opacity-50 cursor-not-allowed",
              isActive && canAccess
                ? "bg-primary text-primary-foreground"
                : canAccess 
                  ? "hover:bg-accent text-foreground"
                  : "bg-muted text-muted-foreground"
            )}
          >
            <span className="font-medium shrink-0">{module.number}.</span>
            <span className="flex-1 text-left truncate">{module.title}</span>
            {!canAccess && (
              <Lock className={`${isMobile ? 'h-3 w-3' : 'h-4 w-4'} text-muted-foreground shrink-0`} />
            )}
            {isCompleted && canAccess && (
              <CheckCircle2 className={`${isMobile ? 'h-3 w-3' : 'h-4 w-4'} text-green-700 shrink-0`} />
            )}
          </button>
        );
      })}
    </div>
  );
};
