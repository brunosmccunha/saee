import { PermissionType } from '@/types/permissionGroups';

export const DEFAULT_PERMISSIONS: Record<string, PermissionType[]> = {
  // Perfis de Estudantes
  'Estudante': [
    'menu_dashboard',
    'view_pei',
    'view_paee'
  ],
  
  // Perfis de Coordenação
  'CLAI': [
    'menu_dashboard',
    'menu_pei',
    'menu_users',
    'menu_courses',
    'menu_reports',
    'menu_demands',
    'menu_settings',
    'view_dashboard',
    'view_pei',
    'add_pei',
    'edit_pei',
    'delete_pei',
    'view_paee',
    'add_paee',
    'edit_paee',
    'delete_paee',
    'view_pei_module',
    'view_user',
    'add_user',
    'edit_user',
    'delete_user',
    'view_course',
    'add_course',
    'edit_course',
    'delete_course',
    'view_report',
    'generate_report',
    'view_demand',
    'add_demand',
    'edit_demand',
    'delete_demand'
  ],
  
  'Coordenadores': [
    'menu_dashboard',
    'menu_pei',
    'menu_courses',
    'menu_reports',
    'view_pei',
    'edit_pei',
    'view_paee',
    'view_course',
    'view_report'
  ],
  
  // Perfis de Docentes
  'Professores': [
    'menu_dashboard',
    'menu_pei_modules',
    'view_pei_module'
  ],
  
  // Perfis Administrativos
  'Administração Geral': [
    'menu_dashboard',
    'menu_pei',
    'menu_users',
    'menu_groups',
    'menu_courses',
    'menu_reports',
    'menu_settings',
    'view_dashboard',
    'view_pei',
    'add_pei',
    'edit_pei',
    'delete_pei',
    'view_paee',
    'add_paee',
    'edit_paee',
    'delete_paee',
    'view_user',
    'add_user',
    'edit_user',
    'delete_user',
    'view_group',
    'add_group',
    'edit_group',
    'delete_group',
    'view_course',
    'add_course',
    'edit_course',
    'delete_course',
    'view_report',
    'generate_report',
    'view_pei_module'
  ]
};
