
import React, { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { usePermissionGroups } from '@/hooks/usePermissionGroups';
import { Plus, Settings, Users, UserPlus, Trash } from 'lucide-react';
import GroupForm from '@/components/permissionGroups/GroupForm';
import ProfileForm from '@/components/permissionGroups/ProfileForm';
import PermissionsForm from '@/components/permissionGroups/PermissionsForm';
import AddUserForm from '@/components/permissionGroups/AddUserForm';
import { Profile, PermissionType } from '@/types/permissionGroups';

const PermissionGroups: React.FC = () => {
  const {
    groups,
    selectedGroup,
    profiles,
    selectedProfile,
    users,
    loading,
    selectGroup,
    selectProfile,
    createGroup,
    createProfile,
    savePermissions,
    addUserToProfile,
    removeUserFromProfile,
    findUserByIdentifier
  } = usePermissionGroups();

  const [isGroupFormOpen, setIsGroupFormOpen] = useState(false);
  const [isProfileFormOpen, setIsProfileFormOpen] = useState(false);
  const [isPermissionsFormOpen, setIsPermissionsFormOpen] = useState(false);
  const [isAddUserFormOpen, setIsAddUserFormOpen] = useState(false);

  const handleSaveGroup = async (name: string) => {
    await createGroup(name);
  };

  const handleSaveProfile = async (groupId: string, name: string) => {
    await createProfile(groupId, name);
  };

  const handleSavePermissions = async (profileId: string, permissions: PermissionType[]) => {
    await savePermissions(profileId, permissions);
  };

  const handleAddUser = async (profileId: string, userId: string) => {
    await addUserToProfile(profileId, userId);
  };

  const handleRemoveUser = async (userProfileId: string) => {
    await removeUserFromProfile(userProfileId);
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Grupos de Permissão</h1>
            <p className="text-muted-foreground">
              Gerencie os grupos de permissão e perfis de acesso dos usuários do sistema.
            </p>
          </div>
          <Button
            onClick={() => setIsGroupFormOpen(true)}
            className="bg-brasil-green hover:bg-brasil-green/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Adicionar Grupo
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Groups List */}
          <Card className="md:col-span-3">
            <CardHeader>
              <CardTitle>Grupos</CardTitle>
              <CardDescription>Selecione um grupo para gerenciar seus perfis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {groups.map(group => (
                  <Button
                    key={group.id}
                    variant={selectedGroup?.id === group.id ? "default" : "outline"}
                    className={`w-full justify-start ${selectedGroup?.id === group.id ? "bg-brasil-green hover:bg-brasil-green/90" : ""}`}
                    onClick={() => selectGroup(group)}
                  >
                    {group.name}
                  </Button>
                ))}
                {groups.length === 0 && !loading && (
                  <p className="text-center text-muted-foreground py-4">
                    Nenhum grupo encontrado
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Profiles and Users */}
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
                  onClick={() => setIsProfileFormOpen(true)}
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
                  
                  <TabsContent value="profiles" className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {profiles.map(profile => (
                        <Card key={profile.id} className={`cursor-pointer transition-colors ${selectedProfile?.id === profile.id ? 'border-brasil-green' : ''}`}>
                          <CardHeader className="pb-2">
                            <CardTitle className="text-lg">{profile.name}</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="w-full"
                                onClick={() => selectProfile(profile)}
                              >
                                <Users className="mr-2 h-4 w-4" />
                                Ver Usuários
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="w-full"
                                onClick={() => {
                                  selectProfile(profile).then(() => {
                                    setIsPermissionsFormOpen(true);
                                  });
                                }}
                              >
                                <Settings className="mr-2 h-4 w-4" />
                                Configurar Permissões
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                    
                    {profiles.length === 0 && !loading && (
                      <p className="text-center text-muted-foreground py-4">
                        Nenhum perfil encontrado neste grupo
                      </p>
                    )}
                  </TabsContent>
                  
                  {selectedProfile && (
                    <TabsContent value="users" className="space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-medium">
                          Usuários do Perfil: {selectedProfile.name}
                        </h3>
                        <Button
                          onClick={() => setIsAddUserFormOpen(true)}
                          size="sm"
                          className="bg-brasil-green hover:bg-brasil-green/90"
                        >
                          <UserPlus className="mr-2 h-4 w-4" />
                          Adicionar Usuário
                        </Button>
                      </div>
                      
                      <div className="border rounded-md divide-y">
                        {users.length > 0 ? (
                          users.map(userProfile => (
                            <div key={userProfile.id} className="p-4 flex justify-between items-center">
                              <div>
                                <p className="font-medium">
                                  {userProfile.user?.name || "Usuário"}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {userProfile.user?.email || "Sem email"}
                                </p>
                                {userProfile.user?.identifier && (
                                  <p className="text-xs text-muted-foreground">
                                    ID: {userProfile.user.identifier}
                                  </p>
                                )}
                              </div>
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => handleRemoveUser(userProfile.id)}
                              >
                                <Trash className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          ))
                        ) : (
                          <p className="text-center text-muted-foreground py-4">
                            Nenhum usuário encontrado neste perfil
                          </p>
                        )}
                      </div>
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
        </div>
      </div>

      {/* Forms */}
      <GroupForm 
        open={isGroupFormOpen}
        onClose={() => setIsGroupFormOpen(false)}
        onSave={handleSaveGroup}
      />

      <ProfileForm
        open={isProfileFormOpen}
        group={selectedGroup}
        onClose={() => setIsProfileFormOpen(false)}
        onSave={handleSaveProfile}
      />

      <PermissionsForm
        open={isPermissionsFormOpen}
        profile={selectedProfile}
        onClose={() => setIsPermissionsFormOpen(false)}
        onSave={handleSavePermissions}
      />

      <AddUserForm
        open={isAddUserFormOpen}
        profile={selectedProfile}
        onClose={() => setIsAddUserFormOpen(false)}
        onSearch={findUserByIdentifier}
        onAdd={handleAddUser}
      />
    </MainLayout>
  );
};

export default PermissionGroups;
