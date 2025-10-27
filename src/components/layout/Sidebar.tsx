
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
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUserPermissions } from '@/hooks/useUserPermissions';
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
  { href: '/relatorios', label: 'Relatórios', icon: FileText },
  { href: '/demandas', label: 'Demandas', icon: BellRing },
  { href: '/ajuda', label: 'Ajuda', icon: HelpCircle },
  { href: '/configuracoes', label: 'Configurações', icon: Settings }
];

const Sidebar: React.FC<SidebarProps> = ({ collapsed = false, onToggle, isMobile = false }) => {
  const { hasPermission, loading } = useUserPermissions();
  const { urgentes, vencidos } = useDeadlineAlerts();
  const totalAlertas = urgentes + vencidos;
  
  // Filtrar itens do menu baseado nas permissões
  const visibleNavItems = navItems.filter(item => {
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
        "h-full fixed left-0 top-16 bottom-0 flex flex-col bg-white border-r shadow-sm transition-all duration-300",
        isMobile ? "w-64 z-50" : "hidden md:flex z-30",
        collapsed ? "w-16" : "w-64"
      )}>
        <div className="flex flex-col flex-1 overflow-y-auto p-4">
          <div className="space-y-2">
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="h-10 w-full" />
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
            className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
            onClick={onToggle}
          />
        )}
        
        {/* Mobile sidebar */}
        <aside 
          className={cn(
            "h-screen fixed left-0 top-0 bottom-0 flex flex-col bg-white border-r shadow-lg transition-transform duration-300 z-50 w-64 md:hidden",
            collapsed ? "-translate-x-full" : "translate-x-0"
          )}
        >
          <div className="flex items-center justify-between p-4 border-b mt-16">
            <h2 className="font-semibold">Menu</h2>
            <Button variant="ghost" size="icon" onClick={onToggle}>
              <X size={20} />
            </Button>
          </div>
          
          <div className="flex flex-col flex-1 overflow-y-auto">
            <nav className="flex-1 px-2 py-4">
              <ul className="space-y-1">
                {visibleNavItems.map((item) => (
                  <li key={item.href}>
                    <NavLink
                      to={item.href}
                      onClick={handleNavClick}
                      className={({ isActive }) => cn(
                        "flex items-center gap-x-3 py-3 px-3 rounded-md text-sm font-medium transition-colors",
                        isActive 
                          ? "bg-brasil-green text-white" 
                          : "text-gray-700 hover:bg-gray-100"
                      )}
                    >
                  <item.icon size={20} />
                  <span>{item.label}</span>
                  {item.href === '/demandas' && totalAlertas > 0 && (
                    <Badge variant="destructive" className="ml-auto">{totalAlertas}</Badge>
                  )}
                </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </aside>
      </>
    );
  }

  // Desktop sidebar
  return (
    <aside 
      className={cn(
        "h-full fixed left-0 top-16 bottom-0 flex flex-col bg-white border-r shadow-sm transition-all duration-300 hidden md:flex z-30",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex flex-col flex-1 overflow-y-auto">
        <nav className="flex-1 px-2 py-4">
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
                      : "text-gray-700 hover:bg-gray-100"
                  )}
                >
                <item.icon size={20} />
                {!collapsed && <span>{item.label}</span>}
                {!collapsed && item.href === '/demandas' && totalAlertas > 0 && (
                  <Badge variant="destructive" className="ml-auto">{totalAlertas}</Badge>
                )}
              </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
