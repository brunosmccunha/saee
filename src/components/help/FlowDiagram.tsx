import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Maximize2, BookOpen } from 'lucide-react';
import { FlowLegend } from './FlowLegend';
import { FlowExample } from './FlowExample';
import { Badge } from '@/components/ui/badge';

interface FlowDiagramProps {
  title: string;
  description: string;
  mermaidCode: string;
  legend?: Array<{ color: string; label: string }>;
  example?: {
    title: string;
    description: string;
    steps: string[];
  };
  relatedTopics?: string[];
}

export const FlowDiagram: React.FC<FlowDiagramProps> = ({ 
  title, 
  description, 
  mermaidCode,
  legend,
  example,
  relatedTopics
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  return (
    <Card id={title.toLowerCase().replace(/[^a-z0-9]+/g, '-')} className="hover:shadow-lg transition-shadow scroll-mt-6">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <CardTitle className="text-xl mb-2">{title}</CardTitle>
            <CardDescription className="text-base">{description}</CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="flex-shrink-0"
          >
            <Maximize2 className="h-4 w-4 mr-2" />
            {isFullscreen ? 'Reduzir' : 'Expandir'}
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Diagrama Mermaid */}
        <div className={`bg-background/50 border rounded-lg overflow-x-auto transition-all ${
          isFullscreen ? 'p-8' : 'p-6'
        }`}>
          <div dangerouslySetInnerHTML={{ 
            __html: `<lov-mermaid>${mermaidCode}</lov-mermaid>` 
          }} />
        </div>

        {/* Legenda */}
        {legend && legend.length > 0 && (
          <FlowLegend items={legend} />
        )}

        {/* Exemplo Prático */}
        {example && (
          <FlowExample
            title={example.title}
            description={example.description}
            steps={example.steps}
          />
        )}

        {/* Tutoriais Relacionados */}
        {relatedTopics && relatedTopics.length > 0 && (
          <div className="bg-muted/30 rounded-lg p-4 border border-border/50">
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="h-4 w-4 text-primary" />
              <h4 className="font-medium text-sm">Tutoriais Relacionados</h4>
            </div>
            <div className="flex flex-wrap gap-2">
              {relatedTopics.map((topic, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {topic}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
