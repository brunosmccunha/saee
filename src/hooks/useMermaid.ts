import { useCallback, useRef, useEffect } from 'react';
import mermaid from 'mermaid';
import { useTheme } from './useTheme';

// Cache para diagramas já renderizados
const diagramCache = new Map<string, string>();

export const useMermaid = () => {
  const { theme } = useTheme();
  const isInitialized = useRef(false);
  
  // Inicializar Mermaid uma única vez quando hook montar
  useEffect(() => {
    if (!isInitialized.current) {
      try {
        const isDark = document.documentElement.classList.contains('dark');
        
        console.log('🔧 [useMermaid] Tentando inicializar Mermaid...');
        
        mermaid.initialize({
          startOnLoad: false,
          theme: isDark ? 'dark' : 'default',
          securityLevel: 'strict',
          logLevel: 'error',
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
        
        isInitialized.current = true;
        console.log('✅ [useMermaid] Mermaid inicializado com tema:', isDark ? 'dark' : 'light');
      } catch (error) {
        console.error('❌ [useMermaid] ERRO CRÍTICO ao inicializar Mermaid:', error);
        console.error('Stack trace:', error instanceof Error ? error.stack : 'N/A');
      }
    }
  }, []);
  
  const renderDiagram = useCallback(async (element: HTMLElement, code: string) => {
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
      const { svg } = await mermaid.render(id, code);
      element.innerHTML = svg;
      
      // Cache the rendered SVG
      diagramCache.set(cacheKey, svg);
      
      console.log('✅ Diagrama renderizado com sucesso');
    } catch (error) {
      console.error('❌ Erro ao renderizar diagrama Mermaid:', error);
      throw error;
    }
  }, [theme]);

  return { renderDiagram };
};
