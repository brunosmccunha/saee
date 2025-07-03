
import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import GroupsList from '@/components/permissionGroups/GroupsList';
import ProfilesAndUsers from '@/components/permissionGroups/ProfilesAndUsers';
import GroupForm from '@/components/permissionGroups/GroupForm';
import ProfileForm from '@/components/permissionGroups/ProfileForm';
import AddUserForm from '@/components/permissionGroups/AddUserForm';
import { usePermissionGroups } from '@/hooks/usePermissionGroups';
import MainLayout from '@/components/layout/MainLayout';
import { useIsMobile } from '@/hooks/use-mobile';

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
    deleteGroup,
    deleteProfile,
    addUserToProfile,
    removeUserFromProfile,
    findUserByIdentifier
  } = usePermissionGroups();

  const [showGroupForm, setShowGroupForm] = useState(false);
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [showAddUserForm, setShowAddUserForm] = useState(false);
  const isMobile = useIsMobile();

  const handleCreateGroup = async (name: string) => {
    await createGroup(name);
  };

  const handleCreateProfile = async (name: string) => {
    if (!selectedGroup) return false;
    
    const success = await createProfile(selectedGroup.id, name);
    return !!success;
  };

  const handleDeleteGroup = async (group: any) => {
    await deleteGroup(group);
  };

  const handleDeleteProfile = async (profile: any) => {
    await deleteProfile(profile);
  };

  const handleAddUser = () => {
    setShowAddUserForm(true);
  };

  const handleSearchAndAddUser = async (identifier: string) => {
    if (!selectedProfile) return false;
    
    const user = await findUserByIdentifier(identifier);
    if (user) {
      return await addUserToProfile(selectedProfile.id, user.id);
    }
    return false;
  };

  const handleRemoveUser = async (userProfileId: string) => {
    return await removeUserFromProfile(userProfileId);
  };

  const handleConfigurePermissions = (profile: any) => {
    // Implementar configuração de permissões
    console.log('Configurar permissões para:', profile);
  };

  return (
    <MainLayout>
      <div className="space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold tracking-tight`}>Grupos de Permissão</h1>
            <p className={`text-muted-foreground ${isMobile ? 'text-sm' : 'text-base'}`}>
              Gerencie grupos, perfis e permissões de usuários no sistema.
            </p>
          </div>
          <Button
            onClick={() => setShowGroupForm(true)}
            className={`bg-brasil-green hover:bg-brasil-green/90 ${isMobile ? 'w-full text-sm' : ''}`}
            size={isMobile ? 'sm' : 'default'}
          >
            <Plus className={`mr-2 ${isMobile ? 'h-3 w-3' : 'h-4 w-4'}`} />
            Novo Grupo
          </Button>
        </div>

        <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'} gap-4 sm:gap-6`}>
          <GroupsList
            groups={groups}
            selectedGroup={selectedGroup}
            loading={loading}
            onSelectGroup={selectGroup}
            onDeleteGroup={handleDeleteGroup}
          />

          {selectedGroup && (
            <ProfilesAndUsers
              selectedGroup={selectedGroup}
              profiles={profiles}
              selectedProfile={selectedProfile}
              users={users}
              loading={loading}
              onAddProfile={() => setShowProfileForm(true)}
              onSelectProfile={selectProfile}
              onConfigurePermissions={handleConfigurePermissions}
              onAddUser={handleAddUser}
              onRemoveUser={handleRemoveUser}
              onDeleteProfile={handleDeleteProfile}
            />
          )}
        </div>

        <GroupForm
          open={showGroupForm}
          onOpenChange={setShowGroupForm}
          onSubmit={handleCreateGroup}
        />

        <ProfileForm
          open={showProfileForm}
          onOpenChange={setShowProfileForm}
          onSubmit={handleCreateProfile}
        />

        <AddUserForm
          open={showAddUserForm}
          profile={selectedProfile}
          onClose={() => setShowAddUserForm(false)}
          onSearch={findUserByIdentifier}
          onAdd={handleSearchAndAddUser}
        />
      </div>
    </MainLayout>
  );
};

export default PermissionGroups;
