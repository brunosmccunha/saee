
import React, { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { usePermissionGroups } from '@/hooks/usePermissionGroups';
import GroupForm from '@/components/permissionGroups/GroupForm';
import ProfileForm from '@/components/permissionGroups/ProfileForm';
import PermissionsForm from '@/components/permissionGroups/PermissionsForm';
import AddUserForm from '@/components/permissionGroups/AddUserForm';
import { PermissionType } from '@/types/permissionGroups';
import GroupsList from '@/components/permissionGroups/GroupsList';
import ProfilesAndUsers from '@/components/permissionGroups/ProfilesAndUsers';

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
    findUserByIdentifier,
    deleteGroup,
    deleteProfile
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

  const handleConfigurePermissions = (profile: any) => {
    selectProfile(profile).then(() => {
      setIsPermissionsFormOpen(true);
    });
  };

  const handleDeleteGroup = async (group: any) => {
    await deleteGroup(group);
  };

  const handleDeleteProfile = async (profile: any) => {
    await deleteProfile(profile);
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
          <GroupsList
            groups={groups}
            selectedGroup={selectedGroup}
            loading={loading}
            onSelectGroup={selectGroup}
            onDeleteGroup={handleDeleteGroup}
          />

          {/* Profiles and Users */}
          <ProfilesAndUsers
            selectedGroup={selectedGroup}
            profiles={profiles}
            selectedProfile={selectedProfile}
            users={users}
            loading={loading}
            onAddProfile={() => setIsProfileFormOpen(true)}
            onSelectProfile={selectProfile}
            onConfigurePermissions={handleConfigurePermissions}
            onAddUser={() => setIsAddUserFormOpen(true)}
            onRemoveUser={handleRemoveUser}
            onDeleteProfile={handleDeleteProfile}
          />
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
