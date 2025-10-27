import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp, Lightbulb, Link as LinkIcon } from 'lucide-react';
import { HelpTopic } from '@/data/helpContent';

interface HelpCardProps {
  topic: HelpTopic;
  categoryLabel: string;
}

export const HelpCard: React.FC<HelpCardProps> = ({ topic, categoryLabel }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{topic.title}</CardTitle>
            <CardDescription className="mt-2">{topic.description}</CardDescription>
          </div>
          <Badge variant="secondary" className="ml-4">
            {categoryLabel}
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-4">
          {/* Passo a passo */}
          <div>
            <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
              📋 Passo a Passo
            </h4>
            <ol className="space-y-2 text-sm text-muted-foreground">
              {topic.steps.slice(0, expanded ? undefined : 4).map((step, index) => (
                <li key={index} className="flex gap-2">
                  <span className="font-medium text-primary">{index + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            
            {topic.steps.length > 4 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setExpanded(!expanded)}
                className="mt-2"
              >
                {expanded ? (
                  <>
                    <ChevronUp className="h-4 w-4 mr-1" />
                    Mostrar menos
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4 mr-1" />
                    Ver mais ({topic.steps.length - 4} passos)
                  </>
                )}
              </Button>
            )}
          </div>

          {/* Dicas */}
          {topic.tips && topic.tips.length > 0 && (
            <div className="bg-yellow-50 dark:bg-yellow-950/20 border-l-4 border-yellow-400 p-4 rounded">
              <h4 className="font-medium text-sm mb-2 flex items-center gap-2 text-yellow-800 dark:text-yellow-200">
                <Lightbulb className="h-4 w-4" />
                Dicas Importantes
              </h4>
              <ul className="space-y-1 text-sm text-yellow-700 dark:text-yellow-300">
                {topic.tips.map((tip, index) => (
                  <li key={index} className="flex gap-2">
                    <span>•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Tópicos relacionados */}
          {topic.relatedTopics && topic.relatedTopics.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <LinkIcon className="h-3 w-3" />
                Ver também:
              </span>
              {topic.relatedTopics.map((relatedId) => (
                <Badge key={relatedId} variant="outline" className="text-xs">
                  {relatedId}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
