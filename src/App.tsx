
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import Login from "./pages/Login";
import PasswordRecovery from "./pages/PasswordRecovery";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import PEIs from "./pages/PEIs";
import Users from "./pages/Users";
import NotFound from "./pages/NotFound";
import PermissionGroups from "./pages/PermissionGroups";
import Courses from "./pages/Courses";
import PEIModules from "./pages/PEIModules";
import Reports from "./pages/Reports";
import Demands from "./pages/Demands";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Rotas públicas */}
            <Route path="/login" element={<Login />} />
            <Route path="/recuperar-senha" element={<PasswordRecovery />} />
            <Route path="/redefinir-senha" element={<ResetPassword />} />
            
            {/* Rotas desprotegidas (temporariamente) */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/peis" element={<PEIs />} />
            <Route path="/usuarios" element={<Users />} />
            <Route path="/grupos-permissao" element={<PermissionGroups />} />
            <Route path="/cursos" element={<Courses />} />
            <Route path="/modulos-pei" element={<PEIModules />} />
            <Route path="/relatorios" element={<Reports />} />
            <Route path="/demandas" element={<Demands />} />
            <Route path="/configuracoes" element={<Settings />} />
            <Route path="/perfil" element={<Profile />} />
            
            {/* Rota raiz - redireciona para dashboard diretamente */}
            <Route path="/" element={<Navigate replace to="/dashboard" />} />
            
            {/* Rota 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
