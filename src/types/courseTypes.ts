// Tipos para o módulo de cursos hierárquico

export interface Course {
  id: string;
  name: string;
  group_id: string | null;
  nivel: string | null;
  formacao: string | null;
  turnos: string[] | null;
  active: boolean;
  coordenador_id: string | null;
  created_at: string;
  updated_at: string;
  group?: {
    id: string;
    name: string;
  } | null;
  coordenador?: {
    id: string;
    name: string;
    email: string;
    identifier: string;
  } | null;
  periods?: CoursePeriod[];
}

export interface CoursePeriod {
  id: string;
  course_id: string;
  period_number: number;
  period_type: 'year' | 'period';
  active: boolean;
  created_at: string;
  updated_at: string;
  disciplines?: Discipline[];
}

// CourseSemester removed - disciplines now link directly to periods

export interface Discipline {
  id: string;
  name: string;
  description?: string;
  active: boolean;
  group_id: string | null;
  created_at: string;
  updated_at: string;
  turno?: string;
  teachers?: DisciplineTeacher[];
}

export interface DisciplineTeacher {
  id: string;
  user_id: string;
  discipline_id: string;
  role: string;
  active: boolean;
  user?: {
    id: string;
    name: string;
    email: string;
    identifier: string;
  };
}

export interface CreateCourseParams {
  name: string;
  group_id: string | null;
  nivel: string | null;
  formacao: string | null;
  coordenador_id: string | null;
  turnos: string[] | null;
  active?: boolean;
}

export interface UpdateCourseParams {
  id: string;
  name: string;
  group_id: string | null;
  nivel: string | null;
  formacao: string | null;
  coordenador_id: string | null;
  turnos: string[] | null;
  active?: boolean;
}

export interface CreatePeriodParams {
  course_id: string;
  period_number: number;
  period_type: 'year' | 'period';
  active?: boolean;
}
