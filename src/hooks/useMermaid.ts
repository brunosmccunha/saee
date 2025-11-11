import { useCallback } from 'react';
import mermaid from 'mermaid';
import { useTheme } from './useTheme';

export const useMermaid = () => {
  const { theme } = useTheme();
  
  const renderDiagram = useCallback(async (element: HTMLElement, code: string) => {
    // Check if dark mode is active
    const isDark = document.documentElement.classList.contains('dark');
    
    // Initialize mermaid with theme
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

    try {
      // Clear previous content
      element.innerHTML = '';
      
      // Generate unique ID for this diagram
      const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
      
      // Render the diagram
      const { svg } = await mermaid.render(id, code);
      element.innerHTML = svg;
    } catch (error) {
      console.error('Erro ao renderizar diagrama Mermaid:', error);
      element.innerHTML = '<div class="text-destructive text-sm p-4">Erro ao carregar diagrama</div>';
    }
  }, [theme]);

  return { renderDiagram };
};
