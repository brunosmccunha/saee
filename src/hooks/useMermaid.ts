import { useCallback, useEffect, useState } from 'react';
import { useTheme } from './useTheme';

// Cache para diagramas já renderizados
const diagramCache = new Map<string, string>();

export const useMermaid = () => {
  const { theme } = useTheme();
  const [mermaidInstance, setMermaidInstance] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Carregar Mermaid apenas uma vez
  useEffect(() => {
    // Se já carregou ou está carregando, não fazer nada
    if (mermaidInstance !== null || isLoading) {
      console.log('🛡️ [useMermaid] Já carregado ou em carregamento, pulando...');
      return;
    }
    
    setIsLoading(true);
    console.log('🔧 [useMermaid] Carregando Mermaid dinamicamente...');
    
    import('mermaid')
      .then((mermaidModule) => {
        const mermaid = mermaidModule.default;
        
        const isDark = document.documentElement.classList.contains('dark');
        
        mermaid.initialize({
          startOnLoad: false,
          theme: isDark ? 'dark' : 'default',
          securityLevel: 'strict',
          flowchart: {
            useMaxWidth: true,
            htmlLabels: true,
            curve: 'basis',
            padding: 20
          },
          themeVariables: {
            fontSize: '16px',
            fontFamily: 'var(--font-sans)'
          }
        });
        
        setMermaidInstance(mermaid);
        setIsLoading(false);
        console.log('✅ [useMermaid] Mermaid carregado com tema:', isDark ? 'dark' : 'light');
      })
      .catch((error) => {
        console.error('❌ [useMermaid] ERRO ao carregar Mermaid:', error);
        setIsLoading(false);
      });
  }, []); // Array vazio - executa apenas no mount
  
  const renderDiagram = useCallback(async (element: HTMLElement, code: string) => {
    if (!mermaidInstance) {
      console.warn('⚠️ [useMermaid] Mermaid ainda não foi carregado');
      throw new Error('Mermaid ainda não está disponível');
    }
    
    const isDark = document.documentElement.classList.contains('dark');
    const cacheKey = `${code}-${isDark ? 'dark' : 'light'}`;
    
    // Return cached diagram if available
    if (diagramCache.has(cacheKey)) {
      console.log('📦 Usando diagrama do cache');
      element.innerHTML = diagramCache.get(cacheKey)!;
      return;
    }
    
    try {
      console.log('🎨 Renderizando novo diagrama...');
      
      // Clear previous content
      element.innerHTML = '';
      
      // Generate unique ID for this diagram
      const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
      
      // Render the diagram
      const { svg } = await mermaidInstance.render(id, code);
      element.innerHTML = svg;
      
      // Cache the rendered SVG
      diagramCache.set(cacheKey, svg);
      
      console.log('✅ Diagrama renderizado com sucesso');
    } catch (error) {
      console.error('❌ Erro ao renderizar diagrama Mermaid:', error);
      throw error;
    }
  }, [mermaidInstance, theme]);

  return { renderDiagram, isReady: !!mermaidInstance };
};
