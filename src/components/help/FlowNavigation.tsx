import React from 'react';
import { ChevronRight } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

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
        <ScrollArea className="h-[600px]">
          <div className="space-y-4">
            {Object.entries(groupedFlows).map(([category, categoryFlows]) => (
              <div key={category}>
                <h4 className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">
                  {category}
                </h4>
                <div className="space-y-1">
                  {categoryFlows.map(flow => (
                    <button
                      key={flow.id}
                      onClick={() => onNavigate(flow.id)}
                      className="w-full text-left text-sm px-2 py-1.5 rounded hover:bg-muted transition-colors flex items-center justify-between group"
                    >
                      <span className="truncate">{flow.title}</span>
                      <ChevronRight className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};
