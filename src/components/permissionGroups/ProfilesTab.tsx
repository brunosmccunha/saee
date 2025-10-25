
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Settings, Users, Trash } from 'lucide-react';
import { Profile } from '@/types/permissionGroups';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useAdministracaoGeralAdmin } from '@/hooks/permissionGroups/useAdministracaoGeralAdmin';

interface ProfilesTabProps {
  profiles: Profile[];
  selectedProfile: Profile | null;
  loading: boolean;
  onSelectProfile: (profile: Profile) => void;
  onViewUsers?: (profile: Profile) => void;
  onConfigurePermissions: (profile: Profile) => void;
  onDeleteProfile: (profile: Profile) => void;
}

const ProfilesTab: React.FC<ProfilesTabProps> = ({
  profiles,
  selectedProfile,
  loading,
  onSelectProfile,
  onViewUsers,
  onConfigurePermissions,
  onDeleteProfile
}) => {
  const [profileToDelete, setProfileToDelete] = useState<Profile | null>(null);
  const { isAdmin: isAdministracaoGeralAdmin } = useAdministracaoGeralAdmin();

  const handleDeleteClick = (profile: Profile, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Se é perfil de sistema e usuário não é admin da Administração Geral, não permite
    if (profile.is_system_profile && !isAdministracaoGeralAdmin) {
      return;
    }
    
    setProfileToDelete(profile);
  };

  const handleConfirmDelete = () => {
    if (profileToDelete) {
      onDeleteProfile(profileToDelete);
      setProfileToDelete(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        {profiles.map(profile => (
          <Card key={profile.id} className={`cursor-pointer transition-colors ${selectedProfile?.id === profile.id ? 'border-brasil-green' : ''}`}>
            <div className="p-4 sm:p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm sm:text-lg font-medium truncate">{profile.name}</h3>
                    {profile.is_system_profile && (
                      <Badge variant="secondary" className="text-xs">Sistema</Badge>
                    )}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0 w-6 h-6 sm:w-8 sm:h-8 -mt-1"
                  onClick={(e) => handleDeleteClick(profile, e)}
                  title="Excluir perfil"
                  disabled={profile.is_system_profile && !isAdministracaoGeralAdmin}
                >
                  <Trash className={`h-3 w-3 sm:h-4 sm:w-4 ${profile.is_system_profile && !isAdministracaoGeralAdmin ? 'text-muted-foreground' : 'text-destructive'}`} />
                </Button>
              </div>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full text-xs sm:text-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onViewUsers?.(profile);
                    onSelectProfile(profile);
                  }}
                >
                  <Users className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                  <span>Ver Usuários</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full text-xs sm:text-sm"
                  onClick={() => onConfigurePermissions(profile)}
                >
                  <Settings className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                  <span>Configurar Permissões</span>
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
      
      {profiles.length === 0 && !loading && (
        <p className="text-center text-muted-foreground py-4 text-sm">
          Nenhum perfil encontrado neste grupo
        </p>
      )}

      <AlertDialog open={!!profileToDelete} onOpenChange={(open) => !open && setProfileToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o perfil "{profileToDelete?.name}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmDelete}
              className="bg-destructive hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ProfilesTab;
