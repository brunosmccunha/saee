import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { User, LogOut, Settings, Menu } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AppLogo from '../AppLogo';
import { useAuth } from '@/context/AuthContext';
import { useIsMobile } from '@/hooks/use-mobile';
import { useUsers } from '@/hooks/useUsers';


interface HeaderProps {
  userName?: string;
  onToggleSidebar?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const navigate = useNavigate();
  const { user, signOut, bonds } = useAuth();
  const { users } = useUsers();
  const isMobile = useIsMobile();
  
  // Find the current user's data from the users table
  const currentUserData = users.find(u => u.email === user?.email);
  
  const fullName = currentUserData?.name || user?.user_metadata?.name || user?.email || 'Usuário';
  
  // Extract first and last name from full name
  const getFirstAndLastName = (name: string) => {
    const nameParts = name.trim().split(' ').filter(part => part.length > 0);
    if (nameParts.length === 1) {
      return nameParts[0];
    } else if (nameParts.length >= 2) {
      return `${nameParts[0]} ${nameParts[nameParts.length - 1]}`;
    }
    return name;
  };
  
  const displayName = getFirstAndLastName(fullName);
  
  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <header className="w-full py-3 px-4 border-b bg-white shadow-sm fixed top-0 left-0 right-0 z-50">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center gap-3">
          {isMobile && onToggleSidebar && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleSidebar}
              className="flex md:hidden"
            >
              <Menu size={20} />
            </Button>
          )}
          <Link to="/dashboard">
            <AppLogo />
          </Link>
        </div>
        
        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2">
                <User size={18} />
                <span className="hidden sm:inline max-w-32 truncate">{displayName}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{fullName}</p>
                  <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                </div>
              </DropdownMenuLabel>
              
              {bonds.length > 0 && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel className="text-xs text-muted-foreground">
                    Vínculos Ativos
                  </DropdownMenuLabel>
                  {bonds.map(bond => (
                    <DropdownMenuItem key={bond.id} className="cursor-default">
                      <div className="flex flex-col">
                        <span className="text-xs font-medium">{bond.type}</span>
                        <span className="text-xs text-muted-foreground">{bond.identifier}</span>
                      </div>
                    </DropdownMenuItem>
                  ))}
                </>
              )}
              
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate('/perfil')}>
                <Settings className="mr-2 h-4 w-4" />
                <span>Perfil</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Sair</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};

export default Header;
