
export type PermissionType = 
  | 'view_dashboard'
  | 'add_pei' | 'edit_pei' | 'delete_pei' | 'view_pei'
  | 'add_user' | 'edit_user' | 'delete_user' | 'view_user'
  | 'add_group' | 'edit_group' | 'delete_group' | 'view_group'
  | 'add_course' | 'edit_course' | 'delete_course' | 'view_course'
  | 'view_pei_module'
  | 'generate_report' | 'view_report'
  | 'add_demand' | 'edit_demand' | 'delete_demand' | 'view_demand';

export interface Group {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  group_id: string;
  name: string;
  created_at: string;
  updated_at: string;
  permissions?: Permission[];
  users?: UserProfile[];
}

export interface Permission {
  id: string;
  profile_id: string;
  permission: PermissionType;
  created_at: string;
}

export interface UserProfile {
  id: string;
  user_id: string;
  profile_id: string;
  created_at: string;
  user?: {
    id: string;
    name: string;
    identifier: string;
    email: string;
  };
}
