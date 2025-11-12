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
  rai?: {
    id: string;
    status: string;
    prazo_conclusao?: string;
    created_at: string;
    pea?: {
      id: string;
      teacher?: {
        id: string;
        name: string;
        email: string;
      };
      pei_discipline?: {
        id: string;
        discipline?: {
          id: string;
          name: string;
        };
        pei?: {
          id: string;
          school_year: number;
          school_semester: string;
          turno?: string;
          course?: {
            id: string;
            name: string;
          };
          course_period?: {
            period_number: number;
            period_type: string;
          };
          paee?: {
            id: string;
            student?: {
              id: string;
              name: string;
              identifier?: string;
            };
          };
        };
      };
    };
  };
}

export interface RAIModuleData {
  // NOVOS CAMPOS - Níveis de Satisfação da Aplicação do PEI
  satisfacao_objetivos?: 'muito_satisfeito' | 'satisfeito' | 'insatisfeito' | 'muito_insatisfeito';
  satisfacao_metodologia?: 'muito_satisfeito' | 'satisfeito' | 'insatisfeito' | 'muito_insatisfeito';
  satisfacao_recursos?: 'muito_satisfeito' | 'satisfeito' | 'insatisfeito' | 'muito_insatisfeito';
  
  // Relatos
  relato_avancos?: string;
  relato_dificuldades?: string;
  
  // Observação das Habilidades Cognitivas/Socioemocionais
  habilidade_atencao?: 'muito_satisfeito' | 'satisfeito' | 'insatisfeito' | 'muito_insatisfeito';
  habilidade_criatividade?: 'muito_satisfeito' | 'satisfeito' | 'insatisfeito' | 'muito_insatisfeito';
  habilidade_organizacao?: 'muito_satisfeito' | 'satisfeito' | 'insatisfeito' | 'muito_insatisfeito';
  habilidade_autonomia?: 'muito_satisfeito' | 'satisfeito' | 'insatisfeito' | 'muito_insatisfeito';
  habilidade_proatividade?: 'muito_satisfeito' | 'satisfeito' | 'insatisfeito' | 'muito_insatisfeito';
  habilidade_frustracao?: 'muito_satisfeito' | 'satisfeito' | 'insatisfeito' | 'muito_insatisfeito';
  habilidade_empatia?: 'muito_satisfeito' | 'satisfeito' | 'insatisfeito' | 'muito_insatisfeito';
  habilidade_autoestima?: 'muito_satisfeito' | 'satisfeito' | 'insatisfeito' | 'muito_insatisfeito';
  habilidade_etica?: 'muito_satisfeito' | 'satisfeito' | 'insatisfeito' | 'muito_insatisfeito';
  
  // Considerações Finais
  consideracoes_finais?: string;
  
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
  
  // CAMPOS ANTIGOS (manter para compatibilidade)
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
  
  // CAMPOS NOVOS conforme formulário
  aspectos_relacionamento?: Record<string, boolean>;
  aspectos_relacionamento_outros_texto?: string;
  aspectos_relacionamento_comentario?: string;
  aspectos_cognitivas?: Record<string, boolean>;
  aspectos_cognitivas_outros_texto?: string;
  aspectos_cognitivas_comentario?: string;
  aspectos_socioemocionais?: Record<string, boolean>;
  aspectos_socioemocionais_outros_texto?: string;
  aspectos_socioemocionais_comentario?: string;
  dificuldades_aprendizagem_observadas?: string;
  habilidades_desenvolvidas?: Array<{
    descricao: string;
    nivel: string;
    observacoes: string;
  }>;
}
