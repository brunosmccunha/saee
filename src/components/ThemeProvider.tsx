import React from 'react';

interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  React.useEffect(() => {
    // Load settings directly from localStorage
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

    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      const savedSettings = localStorage.getItem('userSettings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        if (parsed.theme === 'system') {
          if (e.matches) {
            root.classList.add('dark');
          } else {
            root.classList.remove('dark');
          }
        }
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    
    // Listen for storage changes
    const handleStorageChange = () => {
      const savedSettings = localStorage.getItem('userSettings');
      if (savedSettings) {
        try {
          const settings = JSON.parse(savedSettings);
          const root = document.documentElement;
          
          // Update theme
          root.classList.remove('dark');
          if (settings.theme === 'dark') {
            root.classList.add('dark');
          } else if (settings.theme === 'system') {
            const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches;
            if (systemTheme) {
              root.classList.add('dark');
            }
          }

          // Update density
          root.classList.remove('density-compact', 'density-comfortable', 'density-spacious');
          root.classList.add(`density-${settings.density}`);

          // Update font size
          root.classList.remove('font-small', 'font-medium', 'font-large');
          root.classList.add(`font-${settings.fontSize}`);
        } catch (error) {
          console.error('Error applying settings:', error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('settingsChanged', handleStorageChange);
    
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('settingsChanged', handleStorageChange);
    };
  }, []);

  return <>{children}</>;
}
