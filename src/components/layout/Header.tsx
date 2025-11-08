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
import { useCurrentUserProfile } from '@/hooks/useCurrentUserProfile';
import { NotificationBell } from './NotificationBell';


interface HeaderProps {
  userName?: string;
  onToggleSidebar?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const navigate = useNavigate();
  const { user, signOut, bonds } = useAuth();
  const { profileData: currentUserData } = useCurrentUserProfile();
  const isMobile = useIsMobile();
  
  const fullName = currentUserData?.name || user?.user_metadata?.name || user?.email || 'Usuário';
  
  // 🆕 Log de debug
  React.useEffect(() => {
    console.log('🎭 [Header] Dados atuais:', {
      authEmail: user?.email,
      profileEmail: currentUserData?.email,
      profileName: currentUserData?.name,
      displayName: fullName
    });
  }, [user, currentUserData, fullName]);
  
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
    <header className="w-full h-16 px-3 sm:px-4 border-b-2 border-gray-300 dark:border-gray-700 bg-white dark:bg-background shadow-md fixed top-0 left-0 right-0 z-50">
      <div className="container mx-auto h-full flex justify-between items-center">
        <div className="flex items-center gap-2 sm:gap-3">
          {isMobile && onToggleSidebar && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleSidebar}
              className="flex md:hidden h-8 w-8 sm:h-10 sm:w-10"
            >
              <Menu size={18} className="sm:hidden" />
              <Menu size={20} className="hidden sm:block" />
            </Button>
          )}
          <Link to="/dashboard">
            <AppLogo />
          </Link>
        </div>
        
        <div className="flex items-center gap-2 sm:gap-3">
          <NotificationBell />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2 h-8 sm:h-10 px-2 sm:px-4 text-xs sm:text-sm">
                <User size={16} className="sm:hidden" />
                <User size={18} className="hidden sm:block" />
                <span className="hidden sm:inline max-w-32 truncate">{displayName}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 sm:w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-xs sm:text-sm font-medium leading-none truncate">{fullName}</p>
                  <p className="text-[10px] sm:text-xs leading-none text-muted-foreground truncate">{user?.email}</p>
                </div>
              </DropdownMenuLabel>
              
              {bonds.length > 0 && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel className="text-[10px] sm:text-xs text-muted-foreground">
                    Vínculos Ativos
                  </DropdownMenuLabel>
                  {bonds.map(bond => (
                    <DropdownMenuItem key={bond.id} className="cursor-default">
                      <div className="flex flex-col">
                        <span className="text-[10px] sm:text-xs font-medium truncate">{bond.type}</span>
                        <span className="text-[10px] sm:text-xs text-muted-foreground truncate">{bond.identifier}</span>
                      </div>
                    </DropdownMenuItem>
                  ))}
                </>
              )}
              
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate('/perfil')} className="text-xs sm:text-sm">
                <Settings className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                <span>Perfil</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleLogout} className="text-xs sm:text-sm">
                <LogOut className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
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
