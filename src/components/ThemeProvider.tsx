interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  // Apply theme immediately on mount (no hooks needed)
  if (typeof window !== 'undefined') {
    const savedSettings = localStorage.getItem('userSettings');
    let settings = {
      theme: 'light',
      density: 'comfortable',
      fontSize: 'medium'
    };

    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        settings = {
          theme: parsed.theme || 'light',
          density: parsed.density || 'comfortable',
          fontSize: parsed.fontSize || 'medium'
        };
      } catch (error) {
        console.error('Error parsing saved settings:', error);
      }
    }

    const root = document.documentElement;
    
    // Apply theme
    root.classList.remove('dark');
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else if (settings.theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (systemTheme) {
        root.classList.add('dark');
      }
    }

    // Apply density
    root.classList.remove('density-compact', 'density-comfortable', 'density-spacious');
    root.classList.add(`density-${settings.density}`);

    // Apply font size
    root.classList.remove('font-small', 'font-medium', 'font-large');
    root.classList.add(`font-${settings.fontSize}`);
  }

  return <>{children}</>;
}
