export interface PEI {
  id: string;
  paee_id: string;
  course_id: string;
  course_period_id?: string | null;
  school_year: number;
  school_semester: string;
  turno: string;
  coordinator_id: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  bond_id?: string;
  // Relacionamentos
  paee?: {
    id: string;
    student_id?: string;
    student?: {
      id: string;
      name: string;
      identifier: string;
    };
  };
  course?: {
    id: string;
    name: string;
  };
  course_period?: {
    id: string;
    period_number: number;
    period_type: 'year' | 'period';
    course?: {
      id: string;
      name: string;
    };
  };
  user_bond?: {
    id: string;
    identifier: string;
    course_period_id: string;
    turno: string;
    school_year: number;
  };
  disciplines?: Array<{
    id: string;
    pei_id: string;
    discipline_id: string;
    needs_adaptation: boolean;
    justification?: string;
    discipline?: {
      id: string;
      name: string;
    };
    pea?: {
      id: string;
      pei_discipline_id: string;
      status: string;
      teacher_id: string;
    };
  }>;
}

export interface PEIModuleData {
  [key: string]: any;
  // Campos de conclusão automática
  assinaturas?: Array<{
    user_id: string;
    user_name: string;
    user_email: string;
    role: 'coordenador';
    signed_at: string;
  }>;
  data_conclusao?: string;
  concluido_por?: string;
}

export interface PEIModule {
  id: string;
  pei_id: string;
  module_number: number;
  module_data: PEIModuleData;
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
  justification?: string;
  created_at: string;
  created_by: string | null;
  discipline?: {
    id: string;
    name: string;
  };
}
