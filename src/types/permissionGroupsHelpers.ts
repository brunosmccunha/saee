
import { Group, Profile, Permission, UserProfile, PermissionType } from '@/types/permissionGroups';

export interface UseGroupsReturn {
  groups: Group[];
  loading: boolean;
  fetchGroups: () => Promise<void>;
  createGroup: (name: string) => Promise<Group | null>;
  createMultipleGroups: (groupNames: string[]) => Promise<boolean>;
  updateGroup: (id: string, name: string) => Promise<Group | null>;
  deleteGroup: (id: string) => Promise<boolean>;
  deleteMultipleGroups: (groupIds: string[]) => Promise<boolean>;
}

export interface UseProfilesReturn {
  profiles: Profile[];
  selectedProfile: Profile | null;
  loading: boolean;
  fetchProfiles: (groupId: string) => Promise<void>;
  selectProfile: (profile: Profile) => Promise<Profile>;
  createProfile: (name: string, groupId: string, profileType: 'student' | 'staff' | 'guardian') => Promise<Profile | null>;
  updateProfile: (id: string, name: string, groupId: string, profileType: 'student' | 'staff' | 'guardian') => Promise<Profile | null>;
  deleteProfile: (id: string) => Promise<{ success: boolean, groupId: string | null }>;
  deleteMultipleProfiles: (profileIds: string[]) => Promise<boolean>;
}

export interface UsePermissionsReturn {
  fetchPermissions: (profileId: string) => Promise<Permission[]>;
  savePermissions: (profileId: string, permissions: PermissionType[]) => Promise<boolean>;
}

export interface UseProfileUsersReturn {
  users: UserProfile[];
  loading: boolean;
  fetchProfileUsers: (profileId: string) => Promise<void>;
  addUserToProfile: (profileId: string, userId: string) => Promise<boolean>;
  addMultipleUsersToProfile: (profileId: string, userIds: string[]) => Promise<boolean>;
  removeUserFromProfile: (userProfileId: string) => Promise<boolean>;
  removeMultipleUsers: (userProfileIds: string[]) => Promise<boolean>;
  findUserByIdentifier: (identifier: string) => Promise<any>;
}
