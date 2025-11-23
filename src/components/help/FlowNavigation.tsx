import React from 'react';
import { ChevronRight } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface FlowNavigationProps {
  flows: Array<{ id: string; title: string; category: string }>;
  onNavigate: (flowId: string) => void;
}

export const FlowNavigation: React.FC<FlowNavigationProps> = ({ flows, onNavigate }) => {
  const groupedFlows = flows.reduce((acc, flow) => {
    if (!acc[flow.category]) {
      acc[flow.category] = [];
    }
    acc[flow.category].push(flow);
    return acc;
  }, {} as Record<string, typeof flows>);

  return (
    <div className="hidden lg:block sticky top-6">
      <div className="bg-card border rounded-lg p-4">
        <h3 className="font-semibold text-sm mb-4">Navegação Rápida</h3>
        <ScrollArea className="max-h-[calc(100vh-12rem)]">
          <div className="space-y-5 pr-4">
            <TooltipProvider>
              {Object.entries(groupedFlows).map(([category, categoryFlows]) => (
                <div key={category}>
                  <h4 className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">
                    {category} ({categoryFlows.length})
                  </h4>
                  <div className="space-y-1">
                    {categoryFlows.map(flow => (
                      <Tooltip key={flow.id}>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => onNavigate(flow.id)}
                            className="w-full text-left text-sm px-3 py-2 rounded hover:bg-muted/80 hover:text-foreground transition-colors flex items-start justify-between group gap-2"
                          >
                            <span className="flex-1 break-words leading-tight text-foreground/80 group-hover:text-foreground">
                              {flow.title}
                            </span>
                            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground opacity-50 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-0.5" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="right" className="max-w-xs">
                          <p>{flow.title}</p>
                        </TooltipContent>
                      </Tooltip>
                    ))}
                  </div>
                </div>
              ))}
            </TooltipProvider>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};
