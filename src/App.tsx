
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import ErrorBoundary from "@/components/ErrorBoundary";
import { LoadingFallback } from "@/components/auth/LoadingFallback";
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
import ActivateAccount from "./pages/ActivateAccount";
import ManageActivationCodes from "./pages/ManageActivationCodes";
import PermissionDiagnostics from "./pages/PermissionDiagnostics";
import PermissionsAuditReport from "./pages/PermissionsAuditReport";
import AuditCenter from "./pages/AuditCenter";
import Setup from "./pages/Setup";
import { NotificationPanel } from "@/components/layout/NotificationPanel";
import MainLayout from "./components/layout/MainLayout";
import { RoleBasedAccess } from "@/components/auth/RoleBasedAccess";


// Componente interno para detectar mudanças de rota
const AppContent = () => {
  console.log('🆕 [App] NOVA VERSÃO - Sem RootRedirect - Build:', new Date().toISOString());
  const location = useLocation();
  const { user, loading } = useAuth();
  
  useEffect(() => {
    // Disparar evento customizado quando rota mudar
    console.log(`🧭 [App] Navegação para: ${location.pathname}`);
    window.dispatchEvent(new Event('app-navigation'));
  }, [location.pathname]);

  // Loading com timeout
  if (loading) {
    return <LoadingFallback />;
  }
  
  return (
    <Routes>
      {/* Rotas públicas */}
      <Route path="/login" element={<Login />} />
      <Route path="/setup" element={<Setup />} />
      <Route path="/recuperar-senha" element={<PasswordRecovery />} />
      <Route path="/redefinir-senha" element={<ResetPassword />} />
      <Route path="/ativar-conta" element={<ActivateAccount />} />
      
      {/* Rota de primeiro acesso (protegida) */}
      <Route 
        path="/primeiro-acesso" 
        element={
          <RequiresPasswordChangeRoute>
            <PrimeiroAcesso />
          </RequiresPasswordChangeRoute>
        } 
      />
      
      {/* Rotas protegidas com ErrorBoundary */}
      <Route path="/dashboard" element={<ErrorBoundary><ProtectedRoute><Dashboard /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/peis" element={<ErrorBoundary><ProtectedRoute><PEIs /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/paees/:paee_id" element={<ErrorBoundary><ProtectedRoute><PAEEModules /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/paee-authorization/:paee_id" element={<ErrorBoundary><ProtectedRoute><PAEEAuthorization /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/paees/:paee_id/peis" element={<ErrorBoundary><ProtectedRoute><PAEEPEIs /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/paee-peis/:paee_id" element={<ErrorBoundary><ProtectedRoute><PAEEPEIs /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/paee-view/:paee_id" element={<ErrorBoundary><ProtectedRoute><PAEEView /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/paee-consolidated/:paee_id" element={<ErrorBoundary><ProtectedRoute><PAEEConsolidatedView /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/pei-modules/:pei_id" element={<ErrorBoundary><ProtectedRoute><PEIModulesPage /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/pea-modules/:pea_id" element={<ErrorBoundary><ProtectedRoute><PEAModules /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/rai-modules/:rai_id" element={<ErrorBoundary><ProtectedRoute><RAIModules /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/pei-consolidated/:pei_id" element={<ErrorBoundary><ProtectedRoute><PEIConsolidatedView /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/pea-consolidated/:pea_id" element={<ErrorBoundary><ProtectedRoute><PEAConsolidatedView /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/rai-consolidated/:rai_id" element={<ErrorBoundary><ProtectedRoute><RAIConsolidatedView /></ProtectedRoute></ErrorBoundary>} />
      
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
      
      <Route path="/usuarios" element={<ErrorBoundary><ProtectedRoute><Users /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/user-audit" element={<ErrorBoundary><ProtectedRoute><UserAudit /></ProtectedRoute></ErrorBoundary>} />
      <Route 
        path="/diagnostico-permissoes" 
        element={
          <ErrorBoundary>
            <ProtectedRoute>
              <RoleBasedAccess requiresAdminOrAdminGeral={true}>
                <PermissionDiagnostics />
              </RoleBasedAccess>
            </ProtectedRoute>
          </ErrorBoundary>
        } 
      />
      <Route 
        path="/auditoria" 
        element={
          <ErrorBoundary>
            <ProtectedRoute>
              <RoleBasedAccess requiresAdminOrAdminGeral={true}>
                <AuditCenter />
              </RoleBasedAccess>
            </ProtectedRoute>
          </ErrorBoundary>
        } 
      />
      <Route path="/user-id-sync" element={<ErrorBoundary><ProtectedRoute><UserIDSync /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/gerenciar-codigos-ativacao" element={<ErrorBoundary><ProtectedRoute><ManageActivationCodes /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/grupos-permissao" element={<ErrorBoundary><ProtectedRoute><PermissionGroups /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/cursos" element={<ErrorBoundary><ProtectedRoute><Courses /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/disciplinas" element={<ErrorBoundary><ProtectedRoute><Disciplines /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/modulos-pei" element={<ErrorBoundary><ProtectedRoute><PEIModules /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/relatorios" element={<ErrorBoundary><ProtectedRoute><Reports /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/demandas" element={<ErrorBoundary><ProtectedRoute><Demands /></ProtectedRoute></ErrorBoundary>} />
      <Route 
        path="/notifications" 
        element={
          <ErrorBoundary>
            <ProtectedRoute>
              <MainLayout>
                <div className="container mx-auto py-6">
                  <NotificationPanel />
                </div>
              </MainLayout>
            </ProtectedRoute>
          </ErrorBoundary>
        } 
      />
      <Route path="/ajuda" element={<ErrorBoundary><ProtectedRoute><Help /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/configuracoes" element={<ErrorBoundary><ProtectedRoute><Settings /></ProtectedRoute></ErrorBoundary>} />
      <Route path="/perfil" element={<ErrorBoundary><ProtectedRoute><Profile /></ProtectedRoute></ErrorBoundary>} />
      
      {/* Rota raiz - redireciona baseado em autenticação */}
      <Route 
        path="/" 
        element={
          loading ? (
            <div className="flex items-center justify-center min-h-screen">
              <div className="animate-spin h-8 w-8 border-4 border-brasil-green border-t-transparent rounded-full"></div>
            </div>
          ) : (
            <Navigate to={user ? "/dashboard" : "/login"} replace />
          )
        } 
      />
      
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
