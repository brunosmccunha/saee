import { useCallback, useRef } from 'react';
import mermaid from 'mermaid';
import { useTheme } from './useTheme';

// Cache para diagramas já renderizados
const diagramCache = new Map<string, string>();

export const useMermaid = () => {
  const { theme } = useTheme();
  const isInitialized = useRef(false);
  
  const renderDiagram = useCallback(async (element: HTMLElement, code: string) => {
    // Check if dark mode is active
    const isDark = document.documentElement.classList.contains('dark');
    const cacheKey = `${code}-${isDark ? 'dark' : 'light'}`;
    
    // Return cached diagram if available
    if (diagramCache.has(cacheKey)) {
      element.innerHTML = diagramCache.get(cacheKey)!;
      return;
    }
    
    // Initialize mermaid only once
    if (!isInitialized.current) {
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
      isInitialized.current = true;
    }

    try {
      // Clear previous content
      element.innerHTML = '';
      
      // Generate unique ID for this diagram
      const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
      
      // Render the diagram
      const { svg } = await mermaid.render(id, code);
      element.innerHTML = svg;
      
      // Cache the rendered SVG
      diagramCache.set(cacheKey, svg);
    } catch (error) {
      console.error('Erro ao renderizar diagrama Mermaid:', error);
      element.innerHTML = '<div class="text-destructive text-sm p-4">Erro ao carregar diagrama</div>';
    }
  }, [theme]);

  return { renderDiagram };
};
