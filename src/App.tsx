
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import PasswordRecovery from "./pages/PasswordRecovery";
import ResetPassword from "./pages/ResetPassword";
import PrimeiroAcesso from "./pages/PrimeiroAcesso";
import Dashboard from "./pages/Dashboard";
import PEIs from "./pages/PEIs";
import Users from "./pages/Users";
import NotFound from "./pages/NotFound";
import PermissionGroups from "./pages/PermissionGroups";
import Courses from "./pages/Courses";
import PEIModules from "./pages/PEIModules";
import PAEEModules from "./pages/PAEEModules";
import PAEEAuthorization from "./pages/PAEEAuthorization";
import PEIModulesPage from "./pages/PEIModulesPage";
import PEAModules from "./pages/PEAModules";
import RAIModules from "./pages/RAIModules";
import PAEEPEIs from "./pages/PAEEPEIs";
import PEIView from "./pages/PEIView";
import PEAView from "./pages/PEAView";
import RAIView from "./pages/RAIView";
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
import PEICompleteView from "./pages/PEICompleteView";

const App = () => (
  <TooltipProvider>
    <Toaster />
    <Sonner />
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
      <Route path="/pei-modules/:pei_id" element={<ProtectedRoute><PEIModulesPage /></ProtectedRoute>} />
      <Route path="/pei-view/:pei_id" element={<ProtectedRoute><PEICompleteView /></ProtectedRoute>} />
      <Route path="/pea-modules/:pea_id" element={<ProtectedRoute><PEAModules /></ProtectedRoute>} />
      <Route path="/pea-view/:pea_id" element={<ProtectedRoute><PEAView /></ProtectedRoute>} />
      <Route path="/rai-modules/:rai_id" element={<ProtectedRoute><RAIModules /></ProtectedRoute>} />
      <Route path="/rai-view/:rai_id" element={<ProtectedRoute><RAIView /></ProtectedRoute>} />
      <Route path="/pei-consolidated/:pei_id" element={<ProtectedRoute><PEIConsolidatedView /></ProtectedRoute>} />
      <Route path="/pea-consolidated/:pea_id" element={<ProtectedRoute><PEAConsolidatedView /></ProtectedRoute>} />
      <Route path="/rai-consolidated/:rai_id" element={<ProtectedRoute><RAIConsolidatedView /></ProtectedRoute>} />
      <Route path="/usuarios" element={<ProtectedRoute><Users /></ProtectedRoute>} />
      <Route path="/grupos-permissao" element={<ProtectedRoute><PermissionGroups /></ProtectedRoute>} />
      <Route path="/cursos" element={<ProtectedRoute><Courses /></ProtectedRoute>} />
      <Route path="/modulos-pei" element={<ProtectedRoute><PEIModules /></ProtectedRoute>} />
      <Route path="/relatorios" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
      <Route path="/demandas" element={<ProtectedRoute><Demands /></ProtectedRoute>} />
      <Route path="/ajuda" element={<ProtectedRoute><Help /></ProtectedRoute>} />
      <Route path="/configuracoes" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
      <Route path="/perfil" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      
      {/* Rota raiz - redireciona para login */}
      <Route path="/" element={<Navigate replace to="/login" />} />
      
      {/* Rota 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  </TooltipProvider>
);

export default App;
