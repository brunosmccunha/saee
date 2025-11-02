
import React, { useState, useEffect } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import { cn } from '@/lib/utils';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { useIsMobile } from '@/hooks/use-mobile';

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const isMobile = useIsMobile();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);

  // Ajusta o estado inicial baseado no dispositivo após o primeiro render
  useEffect(() => {
    if (isMobile !== undefined) {
      setSidebarCollapsed(isMobile);
    }
  }, [isMobile]);

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-background overflow-x-hidden">
      <Header onToggleSidebar={toggleSidebar} />
      <div className="flex flex-1 overflow-x-hidden">
        <Sidebar 
          collapsed={sidebarCollapsed} 
          onToggle={toggleSidebar}
          isMobile={isMobile}
        />
        <main 
          className={cn(
            "flex-1 transition-all duration-300 pt-16 overflow-y-auto max-h-[calc(100vh-4rem)]",
            isMobile 
              ? "ml-0 w-full" 
              : sidebarCollapsed 
                ? "ml-16 w-[calc(100vw-4rem)]" 
                : "ml-64 w-[calc(100vw-16rem)]"
          )}
        >
          <div className="container mx-auto px-4 py-6 max-w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
