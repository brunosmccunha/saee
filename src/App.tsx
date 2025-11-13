
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import Login from "./pages/Login";
import PasswordRecovery from "./pages/PasswordRecovery";
import ResetPassword from "./pages/ResetPassword";
import PrimeiroAcesso from "./pages/PrimeiroAcesso";
import Dashboard from "./pages/Dashboard";
import PEIs from "./pages/PEIs";
import Users from "./pages/Users";
import UserAudit from "./pages/UserAudit";
import UserIDSync from "./pages/UserIDSync";
import NotFound from "./pages/NotFound";
import PermissionGroups from "./pages/PermissionGroups";
import Courses from "./pages/Courses";
import Disciplines from "./pages/Disciplines";
import PEIModules from "./pages/PEIModules";
import PAEEModules from "./pages/PAEEModules";
import PAEEAuthorization from "./pages/PAEEAuthorization";
import PEIModulesPage from "./pages/PEIModulesPage";
import PEAModules from "./pages/PEAModules";
import RAIModules from "./pages/RAIModules";
import PAEEPEIs from "./pages/PAEEPEIs";
import Reports from "./pages/Reports";
import Demands from "./pages/Demands";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import Help from "./pages/Help";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import RequiresPasswordChangeRoute from "./components/auth/RequiresPasswordChangeRoute";
import PEIConsolidatedView from "./pages/PEIConsolidatedView";
import PEAConsolidatedView from "./pages/PEAConsolidatedView";
import RAIConsolidatedView from "./pages/RAIConsolidatedView";
import PAEEView from "./pages/PAEEView";
import PAEEConsolidatedView from "./pages/PAEEConsolidatedView";

// Componente para redirecionar baseado no estado de autenticação
const RootRedirect = () => {
  const [checking, setChecking] = useState(true);
  const navigate = useNavigate();
  
  console.log('🎯 [RootRedirect] Componente montado');
  
  useEffect(() => {
    console.log('🔍 [RootRedirect] useEffect executando...');
    
    // Verificar sessão UMA VEZ, sem depender de useAuth()
    supabase.auth.getSession()
      .then(({ data: { session }, error }) => {
        console.log('📦 [RootRedirect] getSession respondeu:', { 
          hasSession: !!session, 
          error: error?.message,
          sessionEmail: session?.user?.email
        });
        
        setChecking(false);
        
        // Navegar imediatamente
        if (session) {
          console.log('✅ [RootRedirect] Sessão válida - navegando para /dashboard');
          navigate('/dashboard', { replace: true });
        } else {
          console.log('❌ [RootRedirect] Sem sessão - navegando para /login');
          navigate('/login', { replace: true });
        }
      })
      .catch(err => {
        console.error('💥 [RootRedirect] ERRO ao verificar sessão:', err);
        setChecking(false);
        navigate('/login', { replace: true });
      });
  }, [navigate]);
  
  if (checking) {
    console.log('⏳ [RootRedirect] Renderizando loading...');
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin h-8 w-8 border-4 border-brasil-green border-t-transparent rounded-full"></div>
      </div>
    );
  }
  
  console.log('🚫 [RootRedirect] Renderizando null (fallback)');
  // Fallback (nunca deve chegar aqui devido ao navigate acima)
  return null;
};

// Componente interno para detectar mudanças de rota
const AppContent = () => {
  const location = useLocation();
  
  useEffect(() => {
    // Disparar evento customizado quando rota mudar
    console.log(`🧭 [App] Navegação para: ${location.pathname}`);
    window.dispatchEvent(new Event('app-navigation'));
  }, [location.pathname]);
  
  return (
    <Routes>
      {/* Rotas públicas */}
      <Route path="/login" element={<Login />} />
      <Route path="/recuperar-senha" element={<PasswordRecovery />} />
      <Route path="/redefinir-senha" element={<ResetPassword />} />
      
      {/* Rota de primeiro acesso (protegida) */}
      <Route 
        path="/primeiro-acesso" 
        element={
          <RequiresPasswordChangeRoute>
            <PrimeiroAcesso />
          </RequiresPasswordChangeRoute>
        } 
      />
      
      {/* Rotas protegidas */}
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/peis" element={<ProtectedRoute><PEIs /></ProtectedRoute>} />
      <Route path="/paees/:paee_id" element={<ProtectedRoute><PAEEModules /></ProtectedRoute>} />
      <Route path="/paee-authorization/:paee_id" element={<ProtectedRoute><PAEEAuthorization /></ProtectedRoute>} />
      <Route path="/paees/:paee_id/peis" element={<ProtectedRoute><PAEEPEIs /></ProtectedRoute>} />
      <Route path="/paee-peis/:paee_id" element={<ProtectedRoute><PAEEPEIs /></ProtectedRoute>} />
      <Route path="/paee-view/:paee_id" element={<ProtectedRoute><PAEEView /></ProtectedRoute>} />
      <Route path="/paee-consolidated/:paee_id" element={<ProtectedRoute><PAEEConsolidatedView /></ProtectedRoute>} />
      <Route path="/pei-modules/:pei_id" element={<ProtectedRoute><PEIModulesPage /></ProtectedRoute>} />
      <Route path="/pea-modules/:pea_id" element={<ProtectedRoute><PEAModules /></ProtectedRoute>} />
      <Route path="/rai-modules/:rai_id" element={<ProtectedRoute><RAIModules /></ProtectedRoute>} />
      <Route path="/pei-consolidated/:pei_id" element={<ProtectedRoute><PEIConsolidatedView /></ProtectedRoute>} />
      <Route path="/pea-consolidated/:pea_id" element={<ProtectedRoute><PEAConsolidatedView /></ProtectedRoute>} />
      <Route path="/rai-consolidated/:rai_id" element={<ProtectedRoute><RAIConsolidatedView /></ProtectedRoute>} />
      
      {/* Rotas de redirecionamento para visualização */}
      <Route 
        path="/pei-view/:pei_id" 
        element={<Navigate to={`/pei-consolidated/${window.location.pathname.split('/').pop()}`} replace />}
      />
      <Route 
        path="/pea-view/:pea_id" 
        element={<Navigate to={`/pea-consolidated/${window.location.pathname.split('/').pop()}`} replace />}
      />
      <Route 
        path="/rai-view/:rai_id" 
        element={<Navigate to={`/rai-consolidated/${window.location.pathname.split('/').pop()}`} replace />}
      />
      
      <Route path="/usuarios" element={<ProtectedRoute><Users /></ProtectedRoute>} />
      <Route path="/user-audit" element={<ProtectedRoute><UserAudit /></ProtectedRoute>} />
      <Route path="/user-id-sync" element={<ProtectedRoute><UserIDSync /></ProtectedRoute>} />
      <Route path="/grupos-permissao" element={<ProtectedRoute><PermissionGroups /></ProtectedRoute>} />
      <Route path="/cursos" element={<ProtectedRoute><Courses /></ProtectedRoute>} />
      <Route path="/disciplinas" element={<ProtectedRoute><Disciplines /></ProtectedRoute>} />
      <Route path="/modulos-pei" element={<ProtectedRoute><PEIModules /></ProtectedRoute>} />
      <Route path="/relatorios" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
      <Route path="/demandas" element={<ProtectedRoute><Demands /></ProtectedRoute>} />
      <Route path="/ajuda" element={<ProtectedRoute><Help /></ProtectedRoute>} />
      <Route path="/configuracoes" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
      <Route path="/perfil" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      
      {/* Rota raiz - redireciona baseado em autenticação */}
      <Route path="/" element={<RootRedirect />} />
      
      {/* Rota 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <TooltipProvider>
    <Toaster />
    <Sonner />
    <AppContent />
  </TooltipProvider>
);

export default App;
