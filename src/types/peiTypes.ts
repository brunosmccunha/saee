export interface PEI {
  id: string;
  paee_id: string;
  course_semester_id: string;
  coordinator_id: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  // Relacionamentos
  paee?: {
    id: string;
    student?: {
      id: string;
      name: string;
      identifier: string;
    };
  };
  course_semester?: {
    id: string;
    semester: number;
    course_year?: {
      id: string;
      year: number;
      course?: {
        id: string;
        name: string;
      };
    };
  };
}

export interface PEIModule {
  id: string;
  pei_id: string;
  module_number: number;
  module_data: any;
  completed: boolean;
  last_updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface PEIDiscipline {
  id: string;
  pei_id: string;
  discipline_id: string;
  needs_adaptation: boolean;
  created_at: string;
  created_by: string | null;
  discipline?: {
    id: string;
    name: string;
    code: string;
  };
}
