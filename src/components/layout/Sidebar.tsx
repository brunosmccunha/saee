
import React from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Clipboard,
  FileText,
  BellRing,
  Settings,
  ShieldCheck,
  HelpCircle,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Wrench,
  Shield
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUnifiedPermissions } from '@/hooks/useUnifiedPermissions';
import { MENU_PERMISSIONS } from '@/types/permissionGroups';
import { Skeleton } from '@/components/ui/skeleton';
import { useDeadlineAlerts } from '@/hooks/useDeadlineAlerts';
import { Badge } from '@/components/ui/badge';

interface SidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
  isMobile?: boolean;
}

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/peis', label: 'PAEE/PEI', icon: FileText },
  { href: '/usuarios', label: 'Usuários', icon: Users },
  { href: '/grupos-permissao', label: 'Grupos de Permissão', icon: ShieldCheck },
  { href: '/cursos', label: 'Cursos', icon: BookOpen },
  { href: '/disciplinas', label: 'Disciplinas', icon: Clipboard },
  { href: '/relatorios', label: 'Relatórios', icon: FileText },
  { href: '/demandas', label: 'Demandas', icon: BellRing },
  { href: '/ajuda', label: 'Ajuda', icon: HelpCircle },
  { href: '/configuracoes', label: 'Configurações', icon: Settings }
];

const Sidebar: React.FC<SidebarProps> = ({ collapsed = false, onToggle, isMobile = false }) => {
  const { hasPermission, loading, isAdministracaoGeral, isSystemAdmin } = useUnifiedPermissions();
  const { urgentes, vencidos } = useDeadlineAlerts();
  const totalAlertas = urgentes + vencidos;
  
  // Filtrar itens do menu baseado nas permissões
  const visibleNavItems = navItems.filter(item => {
    // ✅ Administração Geral vê todo o menu
    if (isAdministracaoGeral) return true;
    
    const permission = MENU_PERMISSIONS[item.href];
    return permission ? hasPermission(permission) : true;
  });

  const handleNavClick = () => {
    if (isMobile && onToggle) {
      onToggle();
    }
  };

  // Mostrar skeleton enquanto carrega permissões
  if (loading) {
    return (
      <aside className={cn(
        "h-full fixed left-0 top-16 bottom-0 flex flex-col bg-white dark:bg-background border-r-2 border-gray-300 dark:border-gray-700 shadow-md transition-all duration-300",
        isMobile ? "w-64 z-50" : "hidden md:flex z-30",
        collapsed ? "w-16" : "w-64"
      )}>
        <div className="flex flex-col flex-1 overflow-y-auto p-3 sm:p-4">
          <div className="space-y-2">
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="h-9 sm:h-10 w-full" />
            ))}
          </div>
        </div>
      </aside>
    );
  }

  if (isMobile) {
    return (
      <>
        {/* Mobile overlay */}
        {!collapsed && (
          <div 
            className="fixed inset-0 bg-black/50 z-[45] md:hidden"
            onClick={onToggle}
          />
        )}
        
        {/* Mobile sidebar */}
        <aside 
          className={cn(
            "h-screen fixed left-0 top-0 bottom-0 flex flex-col bg-background border-r-2 border-gray-300 dark:border-gray-700 shadow-lg transition-transform duration-300 z-50 w-64 md:hidden",
            collapsed ? "-translate-x-full" : "translate-x-0"
          )}
        >
          <div className="flex items-center justify-between p-3 sm:p-4 border-b mt-16">
            <h2 className="font-semibold text-base sm:text-lg">Menu</h2>
            <Button variant="ghost" size="icon" onClick={onToggle} className="h-8 w-8 sm:h-10 sm:w-10">
              <X size={18} className="sm:hidden" />
              <X size={20} className="hidden sm:block" />
            </Button>
          </div>
          
          <div className="flex flex-col flex-1 overflow-y-auto">
            <nav className="flex-1 px-2 py-3 sm:py-4">
              <ul className="space-y-1">
                {visibleNavItems.map((item) => (
                  <li key={item.href}>
                    <NavLink
                      to={item.href}
                      onClick={handleNavClick}
                      className={({ isActive }) => cn(
                        "flex items-center gap-x-3 py-2.5 sm:py-3 px-3 rounded-md text-sm font-medium transition-colors",
                        isActive 
                          ? "bg-brasil-green text-white" 
                          : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                      )}
                    >
                  <item.icon size={18} className="sm:hidden" />
                  <item.icon size={20} className="hidden sm:block" />
                  <span className="text-sm sm:text-base">{item.label}</span>
                  {item.href === '/demandas' && totalAlertas > 0 && (
                    <Badge variant="destructive" className="ml-auto text-xs">{totalAlertas}</Badge>
                  )}
                </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Admin links for mobile */}
            {(isAdministracaoGeral || isSystemAdmin) && (
              <div className="px-2 pb-3 border-t pt-3 space-y-1">
                <NavLink
                  to="/diagnostico-permissoes"
                  onClick={handleNavClick}
                  className={({ isActive }) => cn(
                    "flex items-center gap-x-3 py-2.5 sm:py-3 px-3 rounded-md text-sm font-medium transition-colors",
                    isActive 
                      ? "bg-brasil-green text-white" 
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                  )}
                >
                  <Wrench size={18} className="sm:hidden" />
                  <Wrench size={20} className="hidden sm:block" />
                  <span className="text-sm sm:text-base">Diagnóstico</span>
                </NavLink>
                <NavLink
                  to="/auditoria-permissoes"
                  onClick={handleNavClick}
                  className={({ isActive }) => cn(
                    "flex items-center gap-x-3 py-2.5 sm:py-3 px-3 rounded-md text-sm font-medium transition-colors",
                    isActive 
                      ? "bg-brasil-green text-white" 
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                  )}
                >
                  <Shield size={18} className="sm:hidden" />
                  <Shield size={20} className="hidden sm:block" />
                  <span className="text-sm sm:text-base">Auditoria</span>
                </NavLink>
              </div>
            )}
          </div>
        </aside>
      </>
    );
  }

  // Desktop sidebar
  return (
    <aside 
      className={cn(
        "fixed left-0 top-16 bottom-0 flex flex-col bg-white dark:bg-background border-r-2 border-gray-300 dark:border-gray-700 shadow-md transition-all duration-300 hidden md:flex z-30",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <nav className="flex-1 overflow-y-auto px-2 py-3 md:py-4">
        <ul className="space-y-1">
          {visibleNavItems.map((item) => (
            <li key={item.href}>
              <NavLink
                to={item.href}
                className={({ isActive }) => cn(
                  "flex items-center py-2 px-3 rounded-md text-sm font-medium transition-colors",
                  collapsed ? "gap-x-0 justify-center" : "gap-x-2",
                  isActive 
                    ? "bg-brasil-green text-white" 
                    : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                )}
              >
              <item.icon size={20} />
              {!collapsed && <span className="text-sm md:text-base">{item.label}</span>}
              {!collapsed && item.href === '/demandas' && totalAlertas > 0 && (
                <Badge variant="destructive" className="ml-auto text-xs">{totalAlertas}</Badge>
              )}
            </NavLink>
            </li>
          ))}
        </ul>

        {/* Admin links for desktop */}
        {(isAdministracaoGeral || isSystemAdmin) && (
          <div className="mt-4 pt-4 border-t space-y-1">
            <NavLink
              to="/diagnostico-permissoes"
              className={({ isActive }) => cn(
                "flex items-center py-2 px-3 rounded-md text-sm font-medium transition-colors",
                collapsed ? "gap-x-0 justify-center" : "gap-x-2",
                isActive 
                  ? "bg-brasil-green text-white" 
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              )}
            >
              <Wrench size={20} />
              {!collapsed && <span className="text-sm md:text-base">Diagnóstico</span>}
            </NavLink>
            <NavLink
              to="/auditoria-permissoes"
              className={({ isActive }) => cn(
                "flex items-center py-2 px-3 rounded-md text-sm font-medium transition-colors",
                collapsed ? "gap-x-0 justify-center" : "gap-x-2",
                isActive 
                  ? "bg-brasil-green text-white" 
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              )}
            >
              <Shield size={20} />
              {!collapsed && <span className="text-sm md:text-base">Auditoria</span>}
            </NavLink>
          </div>
        )}
      </nav>

      <div className="mt-auto p-2 border-t">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onToggle}
          className={cn("h-8 w-8", collapsed ? "mx-auto" : "ml-auto")}
        >
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </Button>
      </div>
    </aside>
  );
};

export default Sidebar;
