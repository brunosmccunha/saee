import React from 'react';
import { Info } from 'lucide-react';

interface LegendItem {
  color: string;
  label: string;
}

interface FlowLegendProps {
  items: LegendItem[];
}

export const FlowLegend: React.FC<FlowLegendProps> = ({ items }) => {
  return (
    <div className="bg-muted/30 rounded-lg p-4 border border-border/50">
      <div className="flex items-center gap-2 mb-3">
        <Info className="h-4 w-4 text-primary" />
        <h4 className="font-medium text-sm">Legenda</h4>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {items.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <div 
              className="w-4 h-4 rounded border border-border/50" 
              style={{ backgroundColor: item.color }}
            />
            <span className="text-xs text-muted-foreground">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
