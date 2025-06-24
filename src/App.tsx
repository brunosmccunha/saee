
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
import Disciplines from "./pages/Disciplines";
import PEIModules from "./pages/PEIModules";
import Reports from "./pages/Reports";
import Demands from "./pages/Demands";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import ProtectedRoute from "./components/auth/ProtectedRoute";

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
            
            {/* Rotas protegidas */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/peis" element={<ProtectedRoute><PEIs /></ProtectedRoute>} />
            <Route path="/usuarios" element={<ProtectedRoute><Users /></ProtectedRoute>} />
            <Route path="/grupos-permissao" element={<ProtectedRoute><PermissionGroups /></ProtectedRoute>} />
            <Route path="/cursos" element={<ProtectedRoute><Courses /></ProtectedRoute>} />
            <Route path="/disciplinas" element={<ProtectedRoute><Disciplines /></ProtectedRoute>} />
            <Route path="/modulos-pei" element={<ProtectedRoute><PEIModules /></ProtectedRoute>} />
            <Route path="/relatorios" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
            <Route path="/demandas" element={<ProtectedRoute><Demands /></ProtectedRoute>} />
            <Route path="/configuracoes" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="/perfil" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            
            {/* Rota raiz - redireciona para login */}
            <Route path="/" element={<Navigate replace to="/login" />} />
            
            {/* Rota 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
