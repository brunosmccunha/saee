
export type PermissionType = 
  | 'view_dashboard'
  | 'add_pei' | 'edit_pei' | 'delete_pei' | 'view_pei'
  | 'add_paee' | 'edit_paee' | 'delete_paee' | 'view_paee'
  | 'add_pea' | 'edit_pea' | 'delete_pea' | 'view_pea'
  | 'add_rai' | 'edit_rai' | 'delete_rai' | 'view_rai'
  | 'add_user' | 'edit_user' | 'delete_user' | 'view_user'
  | 'add_group' | 'edit_group' | 'delete_group' | 'view_group'
  | 'add_course' | 'edit_course' | 'delete_course' | 'view_course'
  | 'view_pei_module'
  | 'generate_report' | 'view_report'
  | 'add_demand' | 'edit_demand' | 'delete_demand' | 'view_demand'
  // Permissões de visibilidade de menu
  | 'menu_dashboard'
  | 'menu_pei'
  | 'menu_users'
  | 'menu_groups'
  | 'menu_courses'
  | 'menu_disciplines'
  | 'menu_pei_modules'
  | 'menu_reports'
  | 'menu_demands'
  | 'menu_settings';

// Mapeamento de rotas para permissões de menu
export const MENU_PERMISSIONS: Record<string, PermissionType> = {
  '/dashboard': 'menu_dashboard',
  '/peis': 'menu_pei',
  '/usuarios': 'menu_users',
  '/grupos-permissao': 'menu_groups',
  '/cursos': 'menu_courses',
  '/disciplinas': 'menu_disciplines',
  '/modulos-pei': 'menu_pei_modules',
  '/relatorios': 'menu_reports',
  '/demandas': 'menu_demands',
  '/configuracoes': 'menu_settings'
};

export interface Group {
  id: string;
  name: string;
  is_protected: boolean;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  group_id: string;
  name: string;
  profile_type: 'student' | 'staff' | 'guardian';
  is_system_profile: boolean;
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

export interface StudentBondInfo {
  bondId: string;
  identifier: string;
  courseId: string;
  courseName: string;
  turno: string;
  active: boolean;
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
    type: string;
  };
  studentBonds?: StudentBondInfo[];
}
