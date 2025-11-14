import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';
import { AuthProvider } from "./context/AuthContext";
import { UserGroupProvider } from "./context/UserGroupContext";
import { ThemeProvider } from "./components/ThemeProvider";
import App from "./App.tsx";
import "./index.css";

// ✅ FASE 3 + 6: QueryClient com cache longo e retry inteligente
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // FASE 3: Cache muito mais longo para sobreviver a hard refresh
      staleTime: 30 * 60 * 1000, // 30 minutos
      gcTime: 60 * 60 * 1000, // 1 hora
      
      // FASE 6: Retry inteligente - apenas para erros 5xx e timeout
      retry: (failureCount, error: any) => {
        // Não retry em erros de autenticação (401, 403)
        if (error?.status === 401 || error?.status === 403) {
          console.warn('❌ Erro de auth - não fazer retry');
          return false;
        }
        
        // Não retry em erros 4xx (exceto 429 - rate limit)
        if (error?.status >= 400 && error?.status < 500 && error?.status !== 429) {
          console.warn('❌ Erro do cliente - não fazer retry');
          return false;
        }
        
        // Retry apenas 3 vezes para 5xx e timeout
        return failureCount < 3;
      },
      retryDelay: (attemptIndex) => {
        // Backoff exponencial: 1s, 2s, 4s
        const delay = Math.min(1000 * 2 ** attemptIndex, 4000);
        console.log(`⏱️ Retry #${attemptIndex + 1} em ${delay}ms`);
        return delay;
      },
      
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

// ✅ FASE 4: Persister para cache sobreviver a hard refresh
const persister = createSyncStoragePersister({
  storage: window.sessionStorage,
  key: 'REACT_QUERY_CACHE',
  throttleTime: 1000, // Salvar a cada 1s
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PersistQueryClientProvider 
      client={queryClient} 
      persistOptions={{ persister }}
    >
      <BrowserRouter>
        <ThemeProvider>
          <AuthProvider>
            <UserGroupProvider>
              <App />
            </UserGroupProvider>
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
    </PersistQueryClientProvider>
  </StrictMode>
);
