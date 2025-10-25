
import { useState, useEffect } from 'react';
import { Group, Profile } from '@/types/permissionGroups';
import { useGroups } from './permissionGroups/useGroups';
import { useProfiles } from './permissionGroups/useProfiles';
import { usePermissions } from './permissionGroups/usePermissions';
import { useProfileUsers } from './permissionGroups/useProfileUsers';

export const usePermissionGroups = () => {
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  
  const {
    groups,
    loading: groupsLoading,
    fetchGroups,
    createGroup,
    deleteGroup
  } = useGroups();
  
  const {
    profiles,
    selectedProfile,
    loading: profilesLoading,
    fetchProfiles,
    selectProfile,
    createProfile,
    deleteProfile,
    deleteMultipleProfiles
  } = useProfiles();
  
  const {
    fetchPermissions,
    savePermissions
  } = usePermissions();
  
  const {
    users,
    loading: usersLoading,
    fetchProfileUsers,
    addUserToProfile,
    removeUserFromProfile,
    removeMultipleUsers,
    findUserByIdentifier
  } = useProfileUsers();

  // Derive loading state from all sub-hooks
  const loading = groupsLoading || profilesLoading || usersLoading;

  // Select a group and fetch its profiles
  const handleSelectGroup = (group: Group) => {
    setSelectedGroup(group);
    fetchProfiles(group.id);
  };

  // Handle selecting a profile and fetching its users
  const handleSelectProfile = async (profile: Profile) => {
    const updatedProfile = await selectProfile(profile);
    if (updatedProfile) {
      fetchProfileUsers(updatedProfile.id);
    }
    return updatedProfile;
  };

  // Handle deleting a group
  const handleDeleteGroup = async (group: Group) => {
    const success = await deleteGroup(group.id);
    if (success && selectedGroup?.id === group.id) {
      setSelectedGroup(null);
    }
    return success;
  };

  // Handle deleting a profile
  const handleDeleteProfile = async (profile: Profile) => {
    return await deleteProfile(profile.id);
  };

  // Load groups when the hook is first used
  useEffect(() => {
    fetchGroups();
  }, []);

  return {
    // State
    groups,
    selectedGroup,
    profiles,
    selectedProfile,
    users,
    loading,
    
    // Actions
    fetchGroups,
    selectGroup: handleSelectGroup,
    selectProfile: handleSelectProfile,
    createGroup,
    createProfile,
    savePermissions,
    addUserToProfile,
    removeUserFromProfile,
    removeMultipleUsers,
    findUserByIdentifier,
    deleteGroup: handleDeleteGroup,
    deleteProfile: handleDeleteProfile,
    deleteMultipleProfiles
  };
};
