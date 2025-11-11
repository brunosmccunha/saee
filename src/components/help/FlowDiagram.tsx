import React, { useState, useEffect, useRef } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Maximize2, BookOpen, Loader2 } from 'lucide-react';
import { FlowLegend } from './FlowLegend';
import { FlowExample } from './FlowExample';
import { Badge } from '@/components/ui/badge';
import { useMermaid } from '@/hooks/useMermaid';
import { useTheme } from '@/hooks/useTheme';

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
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shouldRender, setShouldRender] = useState(false);
  const mermaidRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { renderDiagram } = useMermaid();
  const { theme } = useTheme();

  // Lazy loading com IntersectionObserver
  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !shouldRender) {
            setShouldRender(true);
          }
        });
      },
      {
        rootMargin: '100px', // Começa a renderizar 100px antes de entrar na tela
        threshold: 0.01
      }
    );

    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
    };
  }, []);

  // Renderizar diagrama apenas quando shouldRender = true
  useEffect(() => {
    if (mermaidRef.current && mermaidCode && shouldRender) {
      setIsLoading(true);
      setError(null);
      renderDiagram(mermaidRef.current, mermaidCode)
        .then(() => {
          setIsLoading(false);
          setError(null);
        })
        .catch((err) => {
          console.error('Erro detalhado:', err);
          setIsLoading(false);
          setError(err?.message || 'Falha ao renderizar diagrama');
        });
    }
  }, [mermaidCode, theme, isFullscreen, renderDiagram, shouldRender]);

  return (
    <Card ref={containerRef} id={title.toLowerCase().replace(/[^a-z0-9]+/g, '-')} className="hover:shadow-lg transition-shadow scroll-mt-6">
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
          {!shouldRender ? (
            <div className="flex items-center justify-center p-12 text-muted-foreground">
              <span className="text-sm">Role até aqui para carregar o diagrama...</span>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center p-12 space-y-3">
              <div className="text-destructive font-medium">❌ Erro ao carregar diagrama</div>
              <div className="text-xs text-muted-foreground max-w-md text-center">{error}</div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  setError(null);
                  setIsLoading(true);
                  if (mermaidRef.current) {
                    renderDiagram(mermaidRef.current, mermaidCode);
                  }
                }}
              >
                🔄 Tentar novamente
              </Button>
            </div>
          ) : isLoading ? (
            <div className="flex items-center justify-center p-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              <span className="ml-2 text-sm text-muted-foreground">Carregando diagrama...</span>
            </div>
          ) : (
            <div ref={mermaidRef} className="mermaid" />
          )}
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
