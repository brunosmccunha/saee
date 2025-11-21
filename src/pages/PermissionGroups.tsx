import React, { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import MainLayout from '@/components/layout/MainLayout';
import GroupsList from '@/components/permissionGroups/GroupsList';
import ProfilesAndUsers from '@/components/permissionGroups/ProfilesAndUsers';
import GroupForm from '@/components/permissionGroups/GroupForm';
import ProfileForm from '@/components/permissionGroups/ProfileForm';
import AddUserForm from '@/components/permissionGroups/AddUserForm';
import BulkAddUsersDialog from '@/components/permissionGroups/BulkAddUsersDialog';
import PermissionsForm from '@/components/permissionGroups/PermissionsForm';
import { useGroups } from '@/hooks/permissionGroups/useGroups';
import { useProfiles } from '@/hooks/permissionGroups/useProfiles';
import { usePermissions } from '@/hooks/permissionGroups/usePermissions';
import { useProfileUsers } from '@/hooks/permissionGroups/useProfileUsers';
import { Group, Profile } from '@/types/permissionGroups';

const PermissionGroups: React.FC = () => {
  const { 
    groups, 
    loading: groupsLoading, 
    fetchGroups,
    createGroup,
    createMultipleGroups,
    updateGroup, 
    deleteGroup,
    deleteMultipleGroups
  } = useGroups();
  
  const { 
    profiles, 
    selectedProfile,
    loading: profilesLoading, 
    fetchProfiles,
    selectProfile,
    createProfile, 
    updateProfile, 
    deleteProfile,
    deleteMultipleProfiles
  } = useProfiles();

  const { savePermissions } = usePermissions();
  const { 
    users, 
    fetchProfileUsers, 
    addUserToProfile,
    addMultipleUsersToProfile,
    removeUserFromProfile,
    removeMultipleUsers,
    findUserByIdentifier 
  } = useProfileUsers();

  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [showAddUserForm, setShowAddUserForm] = useState(false);
  const [showBulkAddUsersDialog, setShowBulkAddUsersDialog] = useState(false);
  const [showPermissionsForm, setShowPermissionsForm] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [profileForPermissions, setProfileForPermissions] = useState<Profile | null>(null);

  // Load groups when component mounts
  useEffect(() => {
    fetchGroups();
  }, []);

  const handleSelectGroup = (group: Group) => {
    console.log('Selecionando grupo:', group);
    // Só atualiza se for um grupo diferente
    if (selectedGroup?.id !== group.id) {
      setSelectedGroup(group);
      fetchProfiles(group.id);
    }
  };

  const handleAddGroup = () => {
    setEditingGroup(null);
    setShowGroupForm(true);
  };

  const handleEditGroup = (group: Group) => {
    setEditingGroup(group);
    setShowGroupForm(true);
  };

  const handleSaveGroup = async (name: string): Promise<void> => {
    if (editingGroup) {
      await updateGroup(editingGroup.id, name);
    } else {
      await createGroup(name);
    }
    setShowGroupForm(false);
    setEditingGroup(null);
  };

  const handleDeleteGroup = async (group: Group) => {
    await deleteGroup(group.id);
    if (selectedGroup?.id === group.id) {
      setSelectedGroup(null);
    }
  };

  const handleSaveMultipleGroups = async (names: string[]): Promise<void> => {
    await createMultipleGroups(names);
    setShowGroupForm(false);
  };

  const handleDeleteMultipleGroups = async (groupIds: string[]) => {
    await deleteMultipleGroups(groupIds);
    if (selectedGroup && groupIds.includes(selectedGroup.id)) {
      setSelectedGroup(null);
    }
  };

  const handleAddProfile = () => {
    setEditingProfile(null);
    setShowProfileForm(true);
  };

  const handleEditProfile = (profile: Profile) => {
    setEditingProfile(profile);
    setShowProfileForm(true);
  };

  const handleSelectProfile = async (profile: Profile) => {
    const updatedProfile = await selectProfile(profile);
    fetchProfileUsers(updatedProfile.id);
  };

  const handleSaveProfile = async (name: string, groupId: string, profileType: 'student' | 'staff'): Promise<boolean> => {
    if (!selectedGroup) return false;
    
    try {
      if (editingProfile) {
        await updateProfile(editingProfile.id, name, selectedGroup.id, profileType);
      } else {
        await createProfile(name, selectedGroup.id, profileType);
      }
      setShowProfileForm(false);
      setEditingProfile(null);
      return true;
    } catch (error) {
      return false;
    }
  };

  const handleDeleteProfile = async (profile: Profile) => {
    await deleteProfile(profile.id);
  };

  const handleAddUser = () => {
    setShowAddUserForm(true);
  };

  const handleBulkAddUsers = () => {
    setShowBulkAddUsersDialog(true);
  };

  const handleAddUserToProfile = async (profileId: string, userId: string): Promise<void> => {
    await addUserToProfile(profileId, userId);
    fetchProfileUsers(profileId);
  };

  const handleAddMultipleUsersToProfile = async (profileId: string, userIds: string[]): Promise<boolean> => {
    const success = await addMultipleUsersToProfile(profileId, userIds);
    if (success && selectedProfile) {
      await fetchProfileUsers(selectedProfile.id);
    }
    return success;
  };

  const handleRemoveUser = async (userProfileId: string) => {
    await removeUserFromProfile(userProfileId);
    if (selectedProfile) {
      fetchProfileUsers(selectedProfile.id);
    }
  };

  const handleConfigurePermissions = async (profile: Profile) => {
    console.log('Configurar permissões para:', profile);
    const updatedProfile = await selectProfile(profile);
    setProfileForPermissions(updatedProfile);
    setShowPermissionsForm(true);
  };

  const handleSavePermissions = async (profileId: string, permissions: any[]) => {
    await savePermissions(profileId, permissions);
    
    // Recarregar perfis do grupo para garantir dados atualizados
    if (selectedGroup) {
      await fetchProfiles(selectedGroup.id);
    }
    
    // Reselecionar o perfil para ter as permissões atualizadas
    if (profileForPermissions) {
      const updatedProfile = await selectProfile(profileForPermissions);
      setProfileForPermissions(updatedProfile);
    }
    
    setShowPermissionsForm(false);
    setProfileForPermissions(null);
  };

  const handleClosePermissions = () => {
    setShowPermissionsForm(false);
    setProfileForPermissions(null);
  };

  return (
    <MainLayout>
      <div className="space-y-6 py-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Grupos de Permissão</h1>
          <p className="text-muted-foreground">
            Gerencie grupos, perfis e suas permissões no sistema.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4">
            <GroupsList
              groups={groups}
              selectedGroup={selectedGroup}
              loading={groupsLoading}
              onSelectGroup={handleSelectGroup}
              onDeleteGroup={handleDeleteGroup}
              onDeleteMultipleGroups={handleDeleteMultipleGroups}
              onAddGroup={handleAddGroup}
              onEditGroup={handleEditGroup}
            />
          </div>

          <div className="lg:col-span-8">
            <ProfilesAndUsers
              selectedGroup={selectedGroup}
              profiles={profiles}
              selectedProfile={selectedProfile}
              users={users}
              loading={profilesLoading}
              onAddProfile={handleAddProfile}
              onSelectProfile={handleSelectProfile}
              onConfigurePermissions={handleConfigurePermissions}
              onAddUser={handleAddUser}
              onBulkAddUsers={handleBulkAddUsers}
              onRemoveUser={handleRemoveUser}
              onRemoveMultipleUsers={removeMultipleUsers}
              onDeleteProfile={handleDeleteProfile}
              onDeleteMultipleProfiles={deleteMultipleProfiles}
            />
          </div>
        </div>

        <GroupForm
          open={showGroupForm}
          onOpenChange={setShowGroupForm}
          onSubmit={handleSaveGroup}
          onSubmitMultiple={handleSaveMultipleGroups}
          group={editingGroup}
        />

        <ProfileForm
          open={showProfileForm}
          onOpenChange={setShowProfileForm}
          onSubmit={handleSaveProfile}
          profile={editingProfile}
          groups={groups}
        />

        <AddUserForm
          open={showAddUserForm}
          profile={selectedProfile}
          onClose={() => setShowAddUserForm(false)}
          onSearch={findUserByIdentifier}
          onAdd={handleAddUserToProfile}
        />

        <BulkAddUsersDialog
          open={showBulkAddUsersDialog}
          profile={selectedProfile}
          existingUserIds={users.map(u => u.user_id)}
          onClose={() => setShowBulkAddUsersDialog(false)}
          onAdd={handleAddMultipleUsersToProfile}
        />

        <PermissionsForm
          open={showPermissionsForm}
          profile={profileForPermissions}
          onClose={handleClosePermissions}
          onSave={handleSavePermissions}
        />
      </div>
    </MainLayout>
  );
};

export default PermissionGroups;
