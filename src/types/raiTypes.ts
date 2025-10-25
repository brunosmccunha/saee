import { PEA } from './peaTypes';

export interface RAI {
  id: string;
  pea_id: string;
  status: string;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  periodicidade_avaliacao?: string;
  prazo_conclusao?: string;
  dias_aviso_antecipado?: number;
  // Relacionamentos
  pea?: PEA;
}

export interface RAIModule {
  id: string;
  rai_id: string;
  module_number: number;
  module_data: RAIModuleData;
  completed: boolean;
  last_updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface RAIModuleData {
  relacionamento?: string[];
  relacionamento_comentario?: string;
  habilidades_cognitivas?: string[];
  habilidades_cognitivas_comentario?: string;
  habilidades_socioemocionais?: string[];
  habilidades_socioemocionais_comentario?: string;
  avancos_gerais?: string;
  dificuldades_aprendizagem?: string;
  fatores_externos?: string;
  habilidades?: Array<{
    habilidade: string;
    nivel: string;
    observacoes: string;
  }>;
  parecer?: string;
}
