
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
  ShieldCheck
} from 'lucide-react';

interface SidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/peis', label: 'PEIs', icon: FileText },
  { href: '/usuarios', label: 'Usuários', icon: Users },
  { href: '/grupos-permissao', label: 'Grupos de Permissão', icon: ShieldCheck },
  { href: '/cursos', label: 'Cursos', icon: BookOpen },
  { href: '/modulos-pei', label: 'Módulos PEI', icon: Clipboard },
  { href: '/relatorios', label: 'Relatórios', icon: FileText },
  { href: '/demandas', label: 'Demandas', icon: BellRing },
  { href: '/configuracoes', label: 'Configurações', icon: Settings }
];

const Sidebar: React.FC<SidebarProps> = ({ collapsed = false, onToggle }) => {
  return (
    <aside 
      className={cn(
        "h-screen fixed left-0 top-0 bottom-0 pt-16 flex flex-col bg-white border-r shadow-sm transition-all duration-300",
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
                    "flex items-center gap-x-2 py-2 px-3 rounded-md text-sm font-medium transition-colors",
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
