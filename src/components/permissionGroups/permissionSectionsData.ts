
import { PermissionType } from '@/types/permissionGroups';
import { PermissionSectionData } from './PermissionSection';

export const permissionSections: PermissionSectionData[] = [
  {
    title: "Visibilidade do Menu Principal",
    permissions: [
      { value: "menu_dashboard", label: "Dashboard" },
      { value: "menu_pei", label: "PAEE/PEI" },
      { value: "menu_users", label: "Usuários" },
      { value: "menu_groups", label: "Grupos de Permissão" },
      { value: "menu_courses", label: "Cursos" },
      { value: "menu_pei_modules", label: "Módulos PEI" },
      { value: "menu_reports", label: "Relatórios" },
      { value: "menu_demands", label: "Demandas" },
      { value: "menu_settings", label: "Configurações" }
    ]
  },
  {
    title: "Menu Dashboard",
    permissions: [
      { value: "view_dashboard", label: "Visualizar o que tiver no menu Dashboard" }
    ]
  },
  {
    title: "Menu PEIs",
    permissions: [
      { value: "add_pei", label: "Adicionar PEI" },
      { value: "edit_pei", label: "Editar PEI" },
      { value: "delete_pei", label: "Excluir PEI" },
      { value: "view_pei", label: "Visualizar o que tiver no menu PEIs" }
    ]
  },
  {
    title: "Menu Usuários",
    permissions: [
      { value: "add_user", label: "Adicionar usuário" },
      { value: "edit_user", label: "Editar usuário" },
      { value: "delete_user", label: "Excluir usuário" },
      { value: "view_user", label: "Visualizar o que tiver no menu Usuários" }
    ]
  },
  {
    title: "Menu Grupos de Permissão",
    permissions: [
      { value: "add_group", label: "Adicionar Grupo" },
      { value: "edit_group", label: "Editar Grupo" },
      { value: "delete_group", label: "Excluir Grupo" },
      { value: "view_group", label: "Visualizar o que tiver no menu Grupos de Permissão" }
    ]
  },
  {
    title: "Menu Cursos",
    permissions: [
      { value: "add_course", label: "Adicionar curso" },
      { value: "edit_course", label: "Editar curso" },
      { value: "delete_course", label: "Excluir curso" },
      { value: "view_course", label: "Visualizar o que tiver no menu Cursos" }
    ]
  },
  {
    title: "Menu Módulos PEI",
    permissions: [
      { value: "view_pei_module", label: "Visualizar o que tiver no menu Módulos PEI" }
    ]
  },
  {
    title: "Menu Relatórios",
    permissions: [
      { value: "generate_report", label: "Adicionar Gerar relatório" },
      { value: "view_report", label: "Visualizar o que tiver no menu Relatórios" }
    ]
  },
  {
    title: "Menu Demandas",
    permissions: [
      { value: "add_demand", label: "Adicionar demanda" },
      { value: "edit_demand", label: "Editar demanda" },
      { value: "delete_demand", label: "Excluir demanda" },
      { value: "view_demand", label: "Visualizar o que tiver no menu Demandas" }
    ]
  }
];
