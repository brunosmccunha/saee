import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FlowExampleProps {
  title: string;
  description: string;
  steps: string[];
}

export const FlowExample: React.FC<FlowExampleProps> = ({ title, description, steps }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-primary/5 border border-primary/20 rounded-lg overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-primary/10 transition-colors"
      >
        <div className="flex items-center gap-3 text-left">
          <Lightbulb className="h-5 w-5 text-primary flex-shrink-0" />
          <div>
            <h4 className="font-medium text-sm">{title}</h4>
            <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
          </div>
        </div>
        {isExpanded ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground flex-shrink-0" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0" />
        )}
      </button>
      
      {isExpanded && (
        <div className="px-4 pb-4 pt-2 space-y-2 border-t border-primary/20">
          {steps.map((step, index) => (
            <div key={index} className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-medium flex items-center justify-center">
                {index + 1}
              </span>
              <p className="text-sm text-muted-foreground flex-1">{step}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
