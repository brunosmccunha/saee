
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
  onRemoveUser: (userProfileId: string) => void;
  onDeleteProfile: (profile: Profile) => void;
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
  onRemoveUser,
  onDeleteProfile
}) => {
  return (
    <Card className="md:col-span-9">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <CardTitle>Perfis e Usuários</CardTitle>
          <CardDescription>
            {selectedGroup 
              ? `Gerencie os perfis do grupo ${selectedGroup.name}` 
              : "Selecione um grupo para ver seus perfis"}
          </CardDescription>
        </div>
        {selectedGroup && (
          <Button
            onClick={onAddProfile}
            size="sm"
            className="bg-brasil-green hover:bg-brasil-green/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Adicionar Perfil
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {selectedGroup ? (
          <Tabs defaultValue="profiles" className="space-y-4">
            <TabsList>
              <TabsTrigger value="profiles">Perfis</TabsTrigger>
              {selectedProfile && (
                <TabsTrigger value="users">Usuários do Perfil</TabsTrigger>
              )}
            </TabsList>
            
            <TabsContent value="profiles">
              <ProfilesTab 
                profiles={profiles}
                selectedProfile={selectedProfile}
                loading={loading}
                onSelectProfile={onSelectProfile}
                onConfigurePermissions={onConfigurePermissions}
                onDeleteProfile={onDeleteProfile}
              />
            </TabsContent>
            
            {selectedProfile && (
              <TabsContent value="users">
                <UsersTab 
                  users={users}
                  selectedProfile={selectedProfile}
                  onAddUser={onAddUser}
                  onRemoveUser={onRemoveUser}
                />
              </TabsContent>
            )}
          </Tabs>
        ) : (
          <div className="flex flex-col items-center justify-center h-40">
            <p className="text-muted-foreground">
              Selecione um grupo para gerenciar seus perfis e usuários
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ProfilesAndUsers;
