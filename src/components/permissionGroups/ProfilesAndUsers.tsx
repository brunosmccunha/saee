
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus } from 'lucide-react';
import { Group, Profile, UserProfile } from '@/types/permissionGroups';
import ProfilesTab from './ProfilesTab';
import UsersTab from './UsersTab';

interface ProfilesAndUsersProps {
  selectedGroup: Group | null;
  profiles: Profile[];
  selectedProfile: Profile | null;
  users: UserProfile[];
  loading: boolean;
  onAddProfile: () => void;
  onSelectProfile: (profile: Profile) => void;
  onConfigurePermissions: (profile: Profile) => void;
  onAddUser: () => void;
  onBulkAddUsers?: () => void;
  onRemoveUser: (userProfileId: string) => void;
  onRemoveMultipleUsers?: (userProfileIds: string[]) => void;
  onDeleteProfile: (profile: Profile) => void;
  onDeleteMultipleProfiles?: (profileIds: string[]) => void;
}

const ProfilesAndUsers: React.FC<ProfilesAndUsersProps> = ({
  selectedGroup,
  profiles,
  selectedProfile,
  users,
  loading,
  onAddProfile,
  onSelectProfile,
  onConfigurePermissions,
  onAddUser,
  onBulkAddUsers,
  onRemoveUser,
  onRemoveMultipleUsers,
  onDeleteProfile,
  onDeleteMultipleProfiles
}) => {
  const [activeTab, setActiveTab] = React.useState<string>("profiles");

  // Reset to profiles tab when group changes
  React.useEffect(() => {
    // Só reseta para aba de perfis se não houver perfil selecionado
    // Se selectedProfile existe, mantém na aba de usuários
    if (!selectedProfile) {
      setActiveTab("profiles");
    }
  }, [selectedGroup?.id]);

  // Handle viewing users - switch to users tab
  const handleViewUsers = (profile: Profile) => {
    setActiveTab("users");
  };

  return (
    <Card className="lg:col-span-8">
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0 pb-3">
        <div className="w-full sm:w-auto">
          <CardTitle className="text-lg sm:text-xl">Perfis e Usuários</CardTitle>
          <CardDescription className="text-sm">
            {selectedGroup 
              ? `Gerencie os perfis do grupo ${selectedGroup.name}` 
              : "Selecione um grupo para ver seus perfis"}
          </CardDescription>
        </div>
        {selectedGroup && (
          <Button
            onClick={onAddProfile}
            size="sm"
            className="bg-brasil-green hover:bg-brasil-green/90 w-full sm:w-auto"
          >
            <Plus className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
            <span className="text-xs sm:text-sm">Adicionar Perfil</span>
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {selectedGroup ? (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2 bg-muted/50">
              <TabsTrigger 
                value="profiles" 
                className="text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                Perfis
              </TabsTrigger>
              {selectedProfile && (
                <TabsTrigger 
                  value="users" 
                  className="text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                >
                  Usuários do Perfil
                </TabsTrigger>
              )}
            </TabsList>
            
            <TabsContent value="profiles">
              <ProfilesTab 
                profiles={profiles}
                selectedProfile={selectedProfile}
                loading={loading}
                onSelectProfile={onSelectProfile}
                onViewUsers={handleViewUsers}
                onConfigurePermissions={onConfigurePermissions}
                onDeleteProfile={onDeleteProfile}
                onDeleteMultipleProfiles={onDeleteMultipleProfiles}
              />
            </TabsContent>
            
            {selectedProfile && (
              <TabsContent value="users">
                <UsersTab 
                  users={users}
                  selectedProfile={selectedProfile}
                  onAddUser={onAddUser}
                  onBulkAddUsers={onBulkAddUsers}
                  onRemoveUser={onRemoveUser}
                  onRemoveMultipleUsers={onRemoveMultipleUsers}
                />
              </TabsContent>
            )}
          </Tabs>
        ) : (
          <div className="flex flex-col items-center justify-center h-32 sm:h-40">
            <p className="text-muted-foreground text-sm text-center">
              Selecione um grupo para gerenciar seus perfis e usuários
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ProfilesAndUsers;
