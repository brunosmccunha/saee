import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from "./context/AuthContext";
import { UserGroupProvider } from "./context/UserGroupContext";
import { ThemeProvider } from "./components/ThemeProvider";
import App from "./App.tsx";
import "./index.css";

// ✅ FASE 3 + 6: QueryClient com cache longo e retry inteligente
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Cache conservador
      staleTime: 5 * 60 * 1000, // 5 minutos
      gcTime: 10 * 60 * 1000, // 10 minutos
      
      // Retry simples - apenas para erros de rede
      retry: (failureCount, error: any) => {
        // Não retry em erros de autenticação
        if (error?.status === 401 || error?.status === 403) {
          return false;
        }
        
        // Retry apenas 2 vezes
        return failureCount < 2;
      },
      retryDelay: 1000, // 1 segundo fixo
      
      // Servir dados stale enquanto revalida em background
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      
      // CRÍTICO: Manter dados anteriores visíveis durante refetch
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
