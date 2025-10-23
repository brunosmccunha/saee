export type NodeType = 'period' | 'shift' | 'discipline' | 'teacher';

export interface HierarchyAction {
  type: 'edit' | 'delete' | 'toggle' | 'add' | 'manage';
  label: string;
  onClick: () => void;
}

export interface HierarchyNode {
  id: string;
  type: NodeType;
  label: string;
  active: boolean;
  metadata: {
    count?: number;
    code?: string;
    role?: string;
    email?: string;
    shift?: string;
    year?: number;
    semester?: number;
  };
  children?: HierarchyNode[];
  actions?: HierarchyAction[];
}

export interface CourseStats {
  totalPeriods: number;
  totalDisciplines: number;
  totalTeachers: number;
  activePeriods: number;
  activeDisciplines: number;
  activeTeachers: number;
  disciplinesWithoutTeachers: number;
}

export interface DisciplineWithTeachers {
  id: string;
  name: string;
  code: string;
  active: boolean;
  teachers: {
    id: string;
    name: string;
    email: string;
    role: string;
  }[];
}
