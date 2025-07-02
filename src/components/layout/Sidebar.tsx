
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
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
  isMobile?: boolean;
}

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/peis', label: 'PEIs', icon: FileText },
  { href: '/usuarios', label: 'Usuários', icon: Users },
  { href: '/grupos-permissao', label: 'Grupos de Permissão', icon: ShieldCheck },
  { href: '/disciplinas', label: 'Disciplinas', icon: BookOpen },
  { href: '/cursos', label: 'Cursos', icon: BookOpen },
  { href: '/modulos-pei', label: 'Módulos PEI', icon: Clipboard },
  { href: '/relatorios', label: 'Relatórios', icon: FileText },
  { href: '/demandas', label: 'Demandas', icon: BellRing },
  { href: '/configuracoes', label: 'Configurações', icon: Settings }
];

const Sidebar: React.FC<SidebarProps> = ({ collapsed = false, onToggle, isMobile = false }) => {
  const handleNavClick = () => {
    // Fecha o sidebar em mobile após navegação
    if (isMobile && onToggle && !collapsed) {
      onToggle();
    }
  };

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
                {navItems.map((item) => (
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
            {navItems.map((item) => (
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
