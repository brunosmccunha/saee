
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Trash, Settings, Users, CheckSquare } from 'lucide-react';
import { Profile } from '@/types/permissionGroups';
import { useUnifiedPermissions } from '@/hooks/useUnifiedPermissions';

interface ProfilesTabProps {
  profiles: Profile[];
  selectedProfile: Profile | null;
  loading: boolean;
  onSelectProfile: (profile: Profile) => void;
  onViewUsers?: (profile: Profile) => void;
  onConfigurePermissions: (profile: Profile) => void;
  onDeleteProfile: (profile: Profile) => void;
  onDeleteMultipleProfiles?: (profileIds: string[]) => void;
}

const ProfilesTab: React.FC<ProfilesTabProps> = ({
  profiles,
  selectedProfile,
  loading,
  onSelectProfile,
  onViewUsers,
  onConfigurePermissions,
  onDeleteProfile,
  onDeleteMultipleProfiles
}) => {
  const [profileToDelete, setProfileToDelete] = useState<Profile | null>(null);
  const [isMultiSelectMode, setIsMultiSelectMode] = useState(false);
  const [selectedProfileIds, setSelectedProfileIds] = useState<string[]>([]);
  const [showMultiDeleteDialog, setShowMultiDeleteDialog] = useState(false);
  const { isAdministracaoGeral } = useUnifiedPermissions();

  const handleDeleteClick = (profile: Profile, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Se é perfil de sistema e usuário não é admin da Administração Geral, não permite
    if (profile.is_system_profile && !isAdministracaoGeral) {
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

  const toggleProfileSelection = (profileId: string) => {
    setSelectedProfileIds(prev => 
      prev.includes(profileId) 
        ? prev.filter(id => id !== profileId)
        : [...prev, profileId]
    );
  };

  const handleDeleteMultiple = () => {
    if (onDeleteMultipleProfiles && selectedProfileIds.length > 0) {
      onDeleteMultipleProfiles(selectedProfileIds);
      setSelectedProfileIds([]);
      setIsMultiSelectMode(false);
    }
  };

  const canSelectProfile = (profile: Profile) => {
    if (!profile.is_system_profile) return true;
    return isAdministracaoGeral;
  };

  // Filtrar perfis selecionáveis
  const selectableProfiles = profiles.filter(p => 
    isAdministracaoGeral ? true : !p.is_system_profile
  );

  return (
    <>
      <div className="mb-4 flex justify-between items-center">
        <h3 className="text-lg font-medium">Perfis</h3>
        <div className="flex gap-2">
          {isMultiSelectMode && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const allSelectableIds = selectableProfiles.map(p => p.id);
                  setSelectedProfileIds(allSelectableIds);
                }}
              >
                Selecionar Todos
              </Button>
              {selectedProfileIds.length > 0 && (
                <Button
                  onClick={() => setShowMultiDeleteDialog(true)}
                  variant="destructive"
                  size="sm"
                >
                  <Trash className="mr-2 h-4 w-4" />
                  Excluir Selecionados ({selectedProfileIds.length})
                </Button>
              )}
            </>
          )}
          <Button
            onClick={() => {
              setIsMultiSelectMode(!isMultiSelectMode);
              setSelectedProfileIds([]);
            }}
            variant={isMultiSelectMode ? "default" : "outline"}
            size="sm"
          >
            <CheckSquare className="mr-2 h-4 w-4" />
            {isMultiSelectMode ? "Cancelar Seleção" : "Selecionar Múltiplos"}
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        {profiles.length > 0 && !loading ? (
          profiles.map((profile) => (
            <Card
              key={profile.id}
              className={`p-4 transition-all ${
                isMultiSelectMode ? '' : 'cursor-pointer'
              } ${
                selectedProfile?.id === profile.id && !isMultiSelectMode
                  ? 'border-brasil-green bg-brasil-green/5'
                  : 'hover:border-brasil-green/50'
              } ${
                selectedProfileIds.includes(profile.id)
                  ? 'border-brasil-green bg-brasil-green/5'
                  : ''
              }`}
              onClick={() => !isMultiSelectMode && onSelectProfile(profile)}
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {isMultiSelectMode && (
                      <Checkbox
                        checked={selectedProfileIds.includes(profile.id)}
                        onCheckedChange={() => toggleProfileSelection(profile.id)}
                        disabled={!canSelectProfile(profile)}
                        onClick={(e) => e.stopPropagation()}
                      />
                    )}
                    <h3 className="font-medium text-base">{profile.name}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {(profile as any).userCount || 0} {(profile as any).userCount === 1 ? 'usuário' : 'usuários'}
                    </Badge>
                    {profile.is_system_profile && (
                      <Badge variant="secondary" className="text-xs">
                        Sistema
                      </Badge>
                    )}
                  </div>
                </div>
                
                {!isMultiSelectMode && (
                  <div className="flex flex-col gap-2">
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        onViewUsers?.(profile);
                        onSelectProfile(profile);
                      }}
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      <Users className="mr-2 h-4 w-4" />
                      Ver Usuários
                    </Button>
                    
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        onConfigurePermissions(profile);
                      }}
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      <Settings className="mr-2 h-4 w-4" />
                      Configurar Permissões
                    </Button>
                    
                    <Button
                      onClick={(e) => handleDeleteClick(profile, e)}
                      variant="outline"
                      size="sm"
                      className="w-full text-destructive hover:bg-destructive hover:text-destructive-foreground"
                      title={profile.is_system_profile ? "Perfil de sistema (requer autorização)" : "Excluir perfil"}
                    >
                      <Trash className="mr-2 h-4 w-4" />
                      Excluir
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))
        ) : loading ? (
          <p className="text-center text-muted-foreground py-6 text-sm col-span-full">
            Carregando perfis...
          </p>
        ) : (
          <p className="text-center text-muted-foreground py-6 text-sm col-span-full">
            Nenhum perfil encontrado neste grupo
          </p>
        )}
      </div>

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

      <AlertDialog open={showMultiDeleteDialog} onOpenChange={setShowMultiDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão múltipla</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir {selectedProfileIds.length} {selectedProfileIds.length === 1 ? 'perfil' : 'perfis'}? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                handleDeleteMultiple();
                setShowMultiDeleteDialog(false);
              }}
              className="bg-destructive hover:bg-destructive/90"
            >
              Excluir {selectedProfileIds.length} {selectedProfileIds.length === 1 ? 'Perfil' : 'Perfis'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default ProfilesTab;