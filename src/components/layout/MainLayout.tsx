import React, { useState, useEffect } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { cn } from "@/lib/utils";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw } from "lucide-react";

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const isMobile = useIsMobile();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [showSidebar, setShowSidebar] = useState(false);
  const [showSlowWarning, setShowSlowWarning] = useState(false);
  const [loadingSeconds, setLoadingSeconds] = useState(0);

  // Lazy load do Sidebar para melhorar performance inicial
  useEffect(() => {
    const timer = setTimeout(() => setShowSidebar(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Ajusta o estado inicial baseado no dispositivo após o primeiro render
  useEffect(() => {
    if (isMobile !== undefined) {
      setSidebarCollapsed(isMobile);
    }
  }, [isMobile]);

  // Monitor de loading lento
  useEffect(() => {
    const interval = setInterval(() => {
      setLoadingSeconds(prev => prev + 1);
    }, 1000);

    const slowTimer = setTimeout(() => {
      setShowSlowWarning(true);
      console.warn('⚠️ [MainLayout] Sistema lento detectado - Database demorando mais de 15s');
    }, 15000);

    return () => {
      clearInterval(interval);
      clearTimeout(slowTimer);
    };
  }, []);

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  // Tela de erro de loading lento
  if (showSlowWarning) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 p-4 bg-background">
        <AlertCircle className="h-16 w-16 text-yellow-500" />
        <h2 className="text-2xl font-semibold text-center text-foreground">Sistema respondendo lentamente</h2>
        <p className="text-muted-foreground text-center max-w-md">
          O banco de dados está demorando para responder ({loadingSeconds}s)
        </p>
        <p className="text-sm text-muted-foreground text-center max-w-md">
          Isso pode ser devido ao servidor Supabase estar sobrecarregado.
        </p>
        <div className="flex gap-2">
          <Button onClick={() => window.location.reload()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Tentar Novamente
          </Button>
          <Button variant="outline" onClick={() => window.location.href = '/dashboard'}>
            Ir para Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-background overflow-x-hidden">
      <Header onToggleSidebar={toggleSidebar} />
      {showSidebar && <Sidebar collapsed={sidebarCollapsed} onToggle={toggleSidebar} isMobile={isMobile} />}
      <main
        className={cn(
          "flex-1 transition-all duration-300 pt-16 overflow-y-auto h-[calc(100vh-4rem)] px-4 sm:px-6 lg:px-8 pb-6",
          isMobile ? "ml-0 w-full" : sidebarCollapsed ? "ml-16 w-[calc(100vw-4rem)]" : "ml-64 w-[calc(100vw-16rem)]",
        )}
      >
        {children}
      </main>
    </div>
  );
};

export default MainLayout;
