export interface PEA {
  id: string;
  pei_discipline_id: string;
  teacher_id: string;
  status: string;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  periodicidade_avaliacao?: string;
  prazo_conclusao?: string;
  dias_aviso_antecipado?: number;
  // Relacionamentos
  pei_discipline?: {
    id: string;
    discipline?: {
      id: string;
      name: string;
    };
    pei?: {
      id: string;
      paee?: {
        student?: {
          id: string;
          name: string;
          identifier: string;
        };
      };
      course_semester?: {
        semester: number;
        course_year?: {
          year: number;
          course?: {
            name: string;
          };
        };
      };
    };
  };
  teacher?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface PEAModule {
  id: string;
  pea_id: string;
  module_number: number;
  module_data: PEAModuleData;
  completed: boolean;
  last_updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface PEAModuleData {
  objetivo_geral?: string;
  objetivos_especificos?: string;
  conteudos_programaticos?: string;
  metodologia?: string;
  avaliacao?: string;
  bibliografia_basica?: string;
  bibliografia_complementar?: string;
  periodicidade_avaliacao?: string; // Periodicidade de avaliação do PEA
  
  // Campos de conclusão automática
  assinaturas?: Array<{
    user_id: string;
    user_name: string;
    user_email: string;
    role: 'docente_titular' | 'docente_substituto';
    signed_at: string;
  }>;
  data_conclusao?: string;
  concluido_por?: string;
}

export interface ModuleEditHistory {
  id: string;
  module_type: 'pea' | 'rai';
  module_id: string;
  editor_id: string;
  edited_at: string;
  fields_edited: Record<string, any>;
  created_at: string;
}
