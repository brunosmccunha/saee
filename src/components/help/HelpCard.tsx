import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Lightbulb, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HelpTopic } from '@/data/helpContent';

interface HelpCardProps {
  topic: HelpTopic;
  categoryLabel: string;
}

export const HelpCard: React.FC<HelpCardProps> = ({ topic, categoryLabel }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-card border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-foreground mb-1">
              {topic.title}
            </h3>
            <span className="inline-block px-2.5 py-0.5 text-xs font-medium rounded-full bg-primary/10 text-primary">
              {categoryLabel}
            </span>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-4">
          {topic.description}
        </p>

        {/* Pré-requisitos */}
        {topic.prerequisites && topic.prerequisites.length > 0 && (
          <div className="mb-4 p-4 bg-primary/5 border border-primary/20 rounded-lg">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              <h4 className="text-sm font-semibold text-foreground">
                Pré-requisitos
              </h4>
            </div>
            <ul className="space-y-2">
              {topic.prerequisites.map((prereq, index) => (
                <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                  <span className="text-primary mt-0.5">•</span>
                  <span className="flex-1">{prereq}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Botão para expandir/colapsar passos */}
        <Button
          variant="ghost"
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full justify-between hover:bg-primary/10"
        >
          <span className="text-sm font-medium">
            {isExpanded ? 'Ocultar' : 'Ver'} passos detalhados
          </span>
          {isExpanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </Button>

        {/* Passos expandidos */}
        {isExpanded && (
          <div className="mt-4 space-y-3">
            <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20 text-xs font-medium text-primary">
                →
              </span>
              Passos
            </h4>
            <ol className="space-y-2 ml-8">
              {topic.steps.map((step, index) => (
                <li
                  key={index}
                  className="text-sm text-muted-foreground pl-2 border-l-2 border-primary/20"
                >
                  {step}
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Dicas importantes */}
        {topic.tips && topic.tips.length > 0 && isExpanded && (
          <div className="mt-4 p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <h4 className="text-sm font-semibold text-foreground">
                Dicas importantes
              </h4>
            </div>
            <ul className="space-y-1.5">
              {topic.tips.map((tip, index) => (
                <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                  <span className="text-amber-600 dark:text-amber-400 mt-0.5">💡</span>
                  <span className="flex-1">{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Tópicos relacionados */}
        {topic.relatedTopics && topic.relatedTopics.length > 0 && isExpanded && (
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground">
              <span className="font-medium">Tópicos relacionados:</span>{' '}
              {topic.relatedTopics.join(', ')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
