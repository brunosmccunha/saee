
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import MainLayout from '@/components/layout/MainLayout';
import GroupsList from '@/components/permissionGroups/GroupsList';
import ProfilesAndUsers from '@/components/permissionGroups/ProfilesAndUsers';
import GroupForm from '@/components/permissionGroups/GroupForm';
import ProfileForm from '@/components/permissionGroups/ProfileForm';
import { useGroups } from '@/hooks/permissionGroups/useGroups';
import { useProfiles } from '@/hooks/permissionGroups/useProfiles';
import { usePermissions } from '@/hooks/permissionGroups/usePermissions';
import { Group, Profile } from '@/types/permissionGroups';

const PermissionGroups: React.FC = () => {
  const { 
    groups, 
    loading: groupsLoading, 
    createGroup, 
    updateGroup, 
    deleteGroup 
  } = useGroups();
  
  const { 
    profiles, 
    loading: profilesLoading, 
    createProfile, 
    updateProfile, 
    deleteProfile 
  } = useProfiles();

  const { fetchPermissions } = usePermissions();

  const [showGroupForm, setShowGroupForm] = useState(false);
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);

  const handleAddGroup = () => {
    setSelectedGroup(null);
    setShowGroupForm(true);
  };

  const handleEditGroup = (group: Group) => {
    setSelectedGroup(group);
    setShowGroupForm(true);
  };

  const handleSaveGroup = async (name: string): Promise<boolean> => {
    try {
      if (selectedGroup) {
        await updateGroup(selectedGroup.id, name);
      } else {
        await createGroup(name);
      }
      setShowGroupForm(false);
      return true;
    } catch (error) {
      return false;
    }
  };

  const handleDeleteGroup = async (groupId: string) => {
    await deleteGroup(groupId);
  };

  const handleAddProfile = () => {
    setSelectedProfile(null);
    setShowProfileForm(true);
  };

  const handleEditProfile = (profile: Profile) => {
    setSelectedProfile(profile);
    setShowProfileForm(true);
  };

  const handleSaveProfile = async (name: string, groupId: string): Promise<boolean> => {
    try {
      if (selectedProfile) {
        await updateProfile(selectedProfile.id, name, groupId);
      } else {
        await createProfile(name, groupId);
      }
      setShowProfileForm(false);
      return true;
    } catch (error) {
      return false;
    }
  };

  const handleDeleteProfile = async (profileId: string) => {
    await deleteProfile(profileId);
  };

  // Corrigir a função para corresponder à interface esperada
  const handleAddUserToProfile = async (profileId: string, userId: string): Promise<void> => {
    // Implementar lógica de adicionar usuário ao perfil
    console.log('Adicionando usuário', userId, 'ao perfil', profileId);
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Grupos de Permissão</h1>
          <p className="text-muted-foreground">
            Gerencie grupos, perfis e suas permissões no sistema.
          </p>
        </div>

        <Tabs defaultValue="groups" className="space-y-4">
          <TabsList>
            <TabsTrigger value="groups">Grupos</TabsTrigger>
            <TabsTrigger value="profiles">Perfis e Usuários</TabsTrigger>
          </TabsList>

          <TabsContent value="groups">
            <Card className="p-6">
              <GroupsList
                groups={groups}
                loading={groupsLoading}
                onAdd={handleAddGroup}
                onEdit={handleEditGroup}
                onDelete={handleDeleteGroup}
              />
            </Card>
          </TabsContent>

          <TabsContent value="profiles">
            <Card className="p-6">
              <ProfilesAndUsers
                profiles={profiles}
                groups={groups}
                loading={profilesLoading}
                onAddProfile={handleAddProfile}
                onEditProfile={handleEditProfile}
                onDeleteProfile={handleDeleteProfile}
                onAddUser={handleAddUserToProfile}
              />
            </Card>
          </TabsContent>
        </Tabs>

        <GroupForm
          open={showGroupForm}
          onOpenChange={setShowGroupForm}
          onSubmit={handleSaveGroup}
          group={selectedGroup}
        />

        <ProfileForm
          open={showProfileForm}
          onOpenChange={setShowProfileForm}
          onSubmit={handleSaveProfile}
          profile={selectedProfile}
          groups={groups}
        />
      </div>
    </MainLayout>
  );
};

export default PermissionGroups;
