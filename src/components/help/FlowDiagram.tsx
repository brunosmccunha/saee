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
  id?: string;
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
  id,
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
  const { renderDiagram, isReady } = useMermaid();
  const { theme } = useTheme();

  // Lazy loading com IntersectionObserver
  useEffect(() => {
    console.log(`🔍 [FlowDiagram] Montando componente: ${title}`);
    
    if (!containerRef.current) {
      console.warn(`⚠️ [FlowDiagram] containerRef.current é null para: ${title}`);
      return;
    }

    console.log(`👀 [FlowDiagram] Criando IntersectionObserver para: ${title}`);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          console.log(`📊 [FlowDiagram] Intersecting=${entry.isIntersecting} para: ${title}`);
          if (entry.isIntersecting && !shouldRender) {
            console.log(`✅ [FlowDiagram] Diagrama entrou no viewport: ${title}`);
            setShouldRender(true);
          }
        });
      },
      {
        rootMargin: '100px',
        threshold: 0.01
      }
    );

    observer.observe(containerRef.current);

    return () => {
      console.log(`🧹 [FlowDiagram] Desmontando observer para: ${title}`);
      observer.disconnect();
    };
  }, [title]);

  // Fallback: Se após 3 segundos não renderizou, forçar renderização
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!shouldRender) {
        console.warn(`⏰ [FlowDiagram] TIMEOUT! Forçando renderização de: ${title}`);
        setShouldRender(true);
      }
    }, 3000);
    
    return () => clearTimeout(timer);
  }, [shouldRender, title]);

  // Renderizar diagrama quando shouldRender = true E mermaid está pronto
  useEffect(() => {
    if (mermaidRef.current && mermaidCode && shouldRender && isReady) {
      console.log(`🎯 [FlowDiagram] Iniciando renderização de: ${title}`);
      setIsLoading(true);
      setError(null);
      renderDiagram(mermaidRef.current, mermaidCode)
        .then(() => {
          console.log(`✅ [FlowDiagram] Renderizado com sucesso: ${title}`);
          setIsLoading(false);
          setError(null);
        })
        .catch((err) => {
          console.error(`❌ [FlowDiagram] Erro ao renderizar ${title}:`, err);
          setIsLoading(false);
          setError(err?.message || 'Falha ao renderizar diagrama');
        });
    }
  }, [mermaidCode, theme, isFullscreen, renderDiagram, shouldRender, isReady, title]);

  return (
    <Card ref={containerRef} id={id || title.toLowerCase().replace(/[^a-z0-9]+/g, '-')} className="hover:shadow-lg transition-shadow scroll-mt-6">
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
          <div className="relative min-h-[200px]">
            {/* Sempre renderizar o container do diagrama */}
            <div 
              ref={mermaidRef} 
              className="mermaid"
              style={{ display: (!shouldRender || error || isLoading) ? 'none' : 'block' }}
            />
            
            {/* Overlay: Scroll para carregar */}
            {!shouldRender && (
              <div className="flex items-center justify-center p-12 text-muted-foreground">
                <span className="text-sm">Role até aqui para carregar o diagrama...</span>
              </div>
            )}
            
            {/* Overlay: Erro */}
            {shouldRender && error && (
              <div className="flex flex-col items-center justify-center p-12 space-y-3">
                <div className="text-destructive font-medium">❌ Erro ao carregar diagrama</div>
                <div className="text-xs text-muted-foreground max-w-md text-center bg-muted p-3 rounded border">
                  <strong>Detalhes técnicos:</strong><br/>
                  {error}
                </div>
                <div className="text-xs text-muted-foreground">
                  Diagrama: <code className="bg-muted px-2 py-1 rounded">{title}</code>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    console.log(`🔄 [FlowDiagram] Tentando re-renderizar: ${title}`);
                    setError(null);
                    setIsLoading(true);
                    if (mermaidRef.current) {
                      renderDiagram(mermaidRef.current, mermaidCode)
                        .catch(err => {
                          console.error(`❌ [FlowDiagram] Falha ao re-renderizar: ${title}`, err);
                        });
                    }
                  }}
                >
                  🔄 Tentar novamente
                </Button>
              </div>
            )}
            
            {/* Overlay: Loading */}
            {shouldRender && isLoading && !error && (
              <div className="flex items-center justify-center p-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                <span className="ml-2 text-sm text-muted-foreground">Carregando diagrama...</span>
              </div>
            )}
          </div>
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
