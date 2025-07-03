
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
    const success = await createGroup(name);
    if (success) {
      setShowGroupForm(false);
    }
  };

  const handleCreateProfile = async (name: string) => {
    if (!selectedGroup) return false;
    
    const success = await createProfile(selectedGroup.id, name);
    if (success) {
      setShowProfileForm(false);
    }
    return success;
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
            <Card className={`${isMobile ? '' : 'lg:col-span-8'}`}>
              <div className={`p-4 sm:p-6 ${isMobile ? 'space-y-4' : ''}`}>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 sm:mb-6">
                  <h2 className={`${isMobile ? 'text-lg' : 'text-xl'} font-bold`}>
                    Grupo: <span className="text-brasil-green">{selectedGroup.name}</span>
                  </h2>
                  <Button
                    onClick={() => setShowProfileForm(true)}
                    size="sm"
                    className={`bg-brasil-green hover:bg-brasil-green/90 ${isMobile ? 'w-full' : ''}`}
                  >
                    <Plus className={`mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4`} />
                    <span className="text-xs sm:text-sm">Novo Perfil</span>
                  </Button>
                </div>

                <ProfilesAndUsers
                  profiles={profiles}
                  selectedProfile={selectedProfile}
                  users={users}
                  loading={loading}
                  onSelectProfile={selectProfile}
                  onDeleteProfile={handleDeleteProfile}
                  onAddUser={handleAddUser}
                  onRemoveUser={handleRemoveUser}
                />
              </div>
            </Card>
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
