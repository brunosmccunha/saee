
import { PermissionType } from '@/types/permissionGroups';
import { PermissionSectionData } from './PermissionSection';

export const permissionSections: PermissionSectionData[] = [
  {
    title: "Acesso aos Menus",
    permissions: [
      { value: "menu_dashboard", label: "Dashboard" },
      { value: "menu_pei", label: "PAEE/PEI" },
      { value: "menu_users", label: "Usuários" },
      { value: "menu_groups", label: "Grupos de Permissão" },
      { value: "menu_courses", label: "Cursos" },
      { value: "menu_disciplines", label: "Disciplinas" },
      { value: "menu_reports", label: "Relatórios" },
      { value: "menu_demands", label: "Demandas e Prazos" },
      { value: "menu_settings", label: "Configurações" }
    ]
  },
  {
    title: "PAEE e PEI",
    permissions: [
      { value: "add_pei", label: "Criar PAEE/PEI" },
      { value: "edit_pei", label: "Editar PAEE/PEI" },
      { value: "delete_pei", label: "Excluir PAEE/PEI" },
      { value: "view_pei", label: "Visualizar PAEE/PEI" }
    ]
  },
  {
    title: "Usuários",
    permissions: [
      { value: "add_user", label: "Criar usuário" },
      { value: "edit_user", label: "Editar usuário" },
      { value: "delete_user", label: "Excluir usuário" },
      { value: "view_user", label: "Visualizar usuários" }
    ]
  },
  {
    title: "Grupos de Permissão",
    permissions: [
      { value: "add_group", label: "Criar grupo" },
      { value: "edit_group", label: "Editar grupo" },
      { value: "delete_group", label: "Excluir grupo" },
      { value: "view_group", label: "Visualizar grupos" }
    ]
  },
  {
    title: "Cursos e Disciplinas",
    permissions: [
      { value: "add_course", label: "Criar curso/disciplina" },
      { value: "edit_course", label: "Editar curso/disciplina" },
      { value: "delete_course", label: "Excluir curso/disciplina" },
      { value: "view_course", label: "Visualizar cursos/disciplinas" }
    ]
  },
  {
    title: "Relatórios",
    permissions: [
      { value: "generate_report", label: "Gerar relatórios" },
      { value: "view_report", label: "Visualizar relatórios" }
    ]
  }
];
