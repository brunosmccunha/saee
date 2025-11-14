import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from "./context/AuthContext";
import { UserGroupProvider } from "./context/UserGroupContext";
import { ThemeProvider } from "./components/ThemeProvider";
import App from "./App.tsx";
import "./index.css";

// ✅ CORREÇÃO HARD REFRESH: Configurar QueryClient com cache persistente e retry robusto
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Cache persiste entre re-renders mas é limpo no unmount
      staleTime: 2 * 60 * 1000, // 2 minutos
      gcTime: 10 * 60 * 1000, // 10 minutos (antes era cacheTime)
      
      // Retry com backoff exponencial
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      
      // Não refetch automaticamente em hard refresh se dados são recentes
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      
      // Manter dados anteriores durante refetch
      placeholderData: (previousData) => previousData,
    },
    mutations: {
      retry: 1,
      retryDelay: 1000,
    }
  }
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ThemeProvider>
          <AuthProvider>
            <UserGroupProvider>
              <App />
            </UserGroupProvider>
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>
);
