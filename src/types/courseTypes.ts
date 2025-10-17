
// Tipos para o módulo de cursos
export interface Course {
  id: string;
  name: string;
  year: number;
  semester: number;
  group_id: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
  group?: {
    id: string;
    name: string;
  } | null;
}

export interface CourseFilters {
  year: number | null;
  semester: number | null;
}

export interface CreateCourseParams {
  name: string;
  year: number;
  semester: number;
  group_id: string | null;
  active?: boolean;
}

export interface UpdateCourseParams extends CreateCourseParams {
  id: string;
}

export interface Discipline {
  id: string;
  name: string;
  code: string;
  description?: string;
  active: boolean;
  group_id: string | null;
  created_at: string;
  updated_at: string;
}
