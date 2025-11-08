// Estruturas dos módulos para exportação em PDF

export interface FieldDefinition {
  key: string;
  label: string;
  type?: 'text' | 'date' | 'array' | 'textarea' | 'boolean' | 'number';
  section?: string;
}

// ===========================
// ESTRUTURAS PAEE
// ===========================

export const PAEE_MODULE_1_STRUCTURE: FieldDefinition[] = [
  { key: 'ano_ingresso', label: 'Ano de Ingresso', type: 'text' },
  { key: 'escolaridade_atual', label: 'Escolaridade Atual', type: 'text' },
  { key: 'situacao_academica', label: 'Situação Acadêmica', type: 'text' },
  { key: 'motivo_encaminhamento', label: 'Motivo do Encaminhamento', type: 'array' },
  { key: 'motivo_outro', label: 'Especificação do Motivo', type: 'textarea' }
];

export const PAEE_MODULE_3_SECTIONS: Record<string, FieldDefinition[]> = {
  'Dados Pessoais': [
    { key: 'nome_completo', label: 'Nome Completo', type: 'text' },
    { key: 'data_nascimento', label: 'Data de Nascimento', type: 'date' },
    { key: 'genero', label: 'Gênero', type: 'text' },
    { key: 'genero_outro', label: 'Gênero (Outro)', type: 'text' },
    { key: 'telefone_contato', label: 'Telefone para Contato', type: 'text' },
    { key: 'email', label: 'E-mail', type: 'text' }
  ],
  'Situação Familiar e Social': [
    { key: 'possui_filhos', label: 'Possui Filhos', type: 'boolean' },
    { key: 'quantidade_filhos', label: 'Quantidade de Filhos', type: 'number' },
    { key: 'beneficiario_programa_social', label: 'Beneficiário de Programa Social', type: 'array' },
    { key: 'beneficiario_outro', label: 'Outro Programa Social', type: 'text' },
    { key: 'trabalha', label: 'Trabalha', type: 'boolean' },
    { key: 'horario_trabalho', label: 'Horário de Trabalho', type: 'text' },
    { key: 'jornada_trabalho', label: 'Jornada de Trabalho', type: 'text' },
    { key: 'dias_trabalho', label: 'Dias de Trabalho', type: 'array' }
  ],
  'Mapa de Interesses': [
    { key: 'eu_sou', label: 'Eu Sou', type: 'textarea' },
    { key: 'me_sinto_melhor_quando', label: 'Me Sinto Melhor Quando', type: 'textarea' },
    { key: 'me_preocupa_atualmente', label: 'Me Preocupa Atualmente', type: 'textarea' },
    { key: 'perco_calma_quando', label: 'Perco a Calma Quando', type: 'textarea' },
    { key: 'fico_feliz_quando', label: 'Fico Feliz Quando', type: 'textarea' },
    { key: 'tenho_medo_de', label: 'Tenho Medo De', type: 'textarea' },
    { key: 'sinto_orgulho_quando', label: 'Sinto Orgulho Quando', type: 'textarea' },
    { key: 'tres_palavras', label: 'Três Palavras que me Descrevem', type: 'text' },
    { key: 'gostaria_aprender', label: 'Gostaria de Aprender', type: 'textarea' },
    { key: 'as_vezes_preocupado', label: 'Às Vezes me Preocupo Com', type: 'textarea' },
    { key: 'gostaria_de_ser', label: 'Gostaria de Ser', type: 'textarea' },
    { key: 'fora_escola_gosto', label: 'Fora da Escola Gosto de', type: 'textarea' },
    { key: 'faco_melhor', label: 'Faço Melhor', type: 'textarea' },
    { key: 'me_divirto_quando', label: 'Me Divirto Quando', type: 'textarea' },
    { key: 'penso_muito_em', label: 'Penso Muito Em', type: 'textarea' },
    { key: 'aprendo_melhor_quando', label: 'Aprendo Melhor Quando', type: 'textarea' },
    { key: 'nao_gosto_de', label: 'Não Gosto De', type: 'textarea' },
    { key: 'me_sinto_desafiado', label: 'Me Sinto Desafiado Quando', type: 'textarea' },
    { key: 'objetivos_escola', label: 'Objetivos na Escola', type: 'textarea' },
    { key: 'meu_sonho', label: 'Meu Sonho', type: 'textarea' },
    { key: 'objetivo_profissional', label: 'Objetivo Profissional', type: 'textarea' }
  ],
  'Autonomia - Comportamento': [
    { key: 'comportamento_casa', label: 'Comportamento em Casa', type: 'array' },
    { key: 'comportamento_responsaveis', label: 'Comportamento com Responsáveis', type: 'array' },
    { key: 'comportamento_irmaos', label: 'Comportamento com Irmãos', type: 'array' },
    { key: 'comportamento_outras_pessoas', label: 'Comportamento com Outras Pessoas', type: 'array' },
    { key: 'comportamento_escola', label: 'Comportamento na Escola', type: 'array' }
  ],
  'Lazer e Sono': [
    { key: 'preferencia_lazer', label: 'Preferência de Lazer', type: 'text' },
    { key: 'qual_lazer', label: 'Qual Lazer', type: 'textarea' },
    { key: 'qualidade_sono', label: 'Qualidade do Sono', type: 'text' }
  ],
  'Independência nas Atividades de Vida Diária': [
    { key: 'alimentar_se', label: 'Alimentar-se', type: 'text' },
    { key: 'dormir', label: 'Dormir', type: 'text' },
    { key: 'acordar', label: 'Acordar', type: 'text' },
    { key: 'locomover_casa', label: 'Locomover-se em Casa', type: 'text' },
    { key: 'utilizar_banheiro', label: 'Utilizar Banheiro', type: 'text' },
    { key: 'escovar_dentes', label: 'Escovar Dentes', type: 'text' },
    { key: 'tomar_banho', label: 'Tomar Banho', type: 'text' },
    { key: 'vestir_se', label: 'Vestir-se', type: 'text' },
    { key: 'estudar', label: 'Estudar', type: 'text' },
    { key: 'organizar_limpar_lar', label: 'Organizar/Limpar o Lar', type: 'text' },
    { key: 'organizar_material_escolar', label: 'Organizar Material Escolar', type: 'text' },
    { key: 'sair_casa_sozinho', label: 'Sair de Casa Sozinho', type: 'text' },
    { key: 'ir_casa_parentes', label: 'Ir à Casa de Parentes', type: 'text' },
    { key: 'ir_passeios', label: 'Ir a Passeios', type: 'text' },
    { key: 'ir_escola', label: 'Ir à Escola', type: 'text' },
    { key: 'interagir_pares', label: 'Interagir com Pares', type: 'text' },
    { key: 'necessita_apoio_outra_atividade', label: 'Necessita Apoio em Outra Atividade', type: 'boolean' },
    { key: 'qual_atividade_apoio', label: 'Qual Atividade Necessita Apoio', type: 'textarea' }
  ]
};

export const PAEE_MODULE_4_SECTIONS: Record<string, FieldDefinition[]> = {
  'Composição Familiar': [
    { key: 'responsaveis', label: 'Responsáveis/Familiares', type: 'array' },
    { key: 'membros_convivem', label: 'Membros que Convivem', type: 'array' },
    { key: 'possui_irmaos', label: 'Possui Irmãos', type: 'boolean' },
    { key: 'quantidade_irmaos', label: 'Quantidade de Irmãos', type: 'number' },
    { key: 'irmaos_mais_velhos', label: 'Irmãos Mais Velhos', type: 'number' },
    { key: 'irmaos_mais_novos', label: 'Irmãos Mais Novos', type: 'number' }
  ],
  'Relações Familiares': [
    { key: 'identificacao_familiar', label: 'Identificação com Familiar', type: 'boolean' },
    { key: 'identificacao_quem', label: 'Com Quem se Identifica', type: 'text' },
    { key: 'relacao_negativa', label: 'Relação Negativa', type: 'boolean' },
    { key: 'relacao_negativa_quem', label: 'Com Quem Tem Relação Negativa', type: 'text' },
    { key: 'convivencia_pais', label: 'Convivência com os Pais', type: 'text' },
    { key: 'relacionamento_irmaos', label: 'Relacionamento com Irmãos', type: 'textarea' }
  ],
  'Saúde e Desenvolvimento': [
    { key: 'diagnostico_deficiencia_tea', label: 'Diagnóstico de Deficiência/TEA', type: 'boolean' },
    { key: 'tipo_deficiencia', label: 'Tipo de Deficiência', type: 'array' },
    { key: 'profissional_atestou', label: 'Profissional que Atestou', type: 'array' },
    { key: 'usa_medicamento', label: 'Usa Medicamento', type: 'boolean' },
    { key: 'medicamentos_quais', label: 'Quais Medicamentos', type: 'textarea' },
    { key: 'alergias', label: 'Possui Alergias', type: 'boolean' },
    { key: 'alergias_quais', label: 'Quais Alergias', type: 'textarea' }
  ],
  'Acompanhamentos': [
    { key: 'faz_acompanhamento', label: 'Faz Acompanhamento', type: 'boolean' },
    { key: 'acompanhamento_quais', label: 'Quais Acompanhamentos', type: 'array' },
    { key: 'acompanhamento_profissional', label: 'Profissional do Acompanhamento', type: 'text' },
    { key: 'acompanhamento_local', label: 'Local do Acompanhamento', type: 'text' },
    { key: 'acompanhamento_inicio', label: 'Início do Acompanhamento', type: 'date' },
    { key: 'acompanhamento_termino', label: 'Término do Acompanhamento', type: 'date' }
  ],
  'Contexto Socioeconômico': [
    { key: 'renda_familiar', label: 'Renda Familiar', type: 'text' },
    { key: 'acesso_livros', label: 'Acesso a Livros', type: 'boolean' },
    { key: 'acesso_internet', label: 'Acesso à Internet', type: 'boolean' },
    { key: 'acesso_televisao', label: 'Acesso à Televisão', type: 'boolean' },
    { key: 'saneamento_basico', label: 'Saneamento Básico', type: 'boolean' },
    { key: 'banheiro', label: 'Número de Banheiros', type: 'number' },
    { key: 'computadores', label: 'Número de Computadores', type: 'number' },
    { key: 'celulares', label: 'Número de Celulares', type: 'number' }
  ],
  'Participação Familiar': [
    { key: 'nivel_participacao', label: 'Nível de Participação Familiar', type: 'text' },
    { key: 'envolvimento_projetos', label: 'Envolvimento em Projetos', type: 'boolean' },
    { key: 'participa_reunioes', label: 'Participa de Reuniões', type: 'boolean' },
    { key: 'participa_comemorações', label: 'Participa de Comemorações', type: 'boolean' },
    { key: 'consciencia_direitos', label: 'Consciência dos Direitos', type: 'boolean' }
  ]
};

// ===========================
// ESTRUTURAS PEI
// ===========================

export const PEI_MODULE_STRUCTURES: Record<number, FieldDefinition[]> = {
  7: [
    { key: 'identificacao_diagnostico', label: 'Identificação e Diagnóstico', type: 'textarea' },
    { key: 'necessidades_especiais', label: 'Necessidades Especiais', type: 'textarea' },
    { key: 'recursos_acessibilidade', label: 'Recursos de Acessibilidade', type: 'textarea' }
  ],
  8: [
    { key: 'objetivos_gerais', label: 'Objetivos Gerais', type: 'textarea' },
    { key: 'objetivos_especificos', label: 'Objetivos Específicos', type: 'textarea' },
    { key: 'metas_curto_prazo', label: 'Metas de Curto Prazo', type: 'textarea' },
    { key: 'metas_longo_prazo', label: 'Metas de Longo Prazo', type: 'textarea' }
  ],
  9: [
    { key: 'recursos_pedagogicos', label: 'Recursos Pedagógicos', type: 'textarea' },
    { key: 'adaptacoes_curriculares', label: 'Adaptações Curriculares', type: 'textarea' },
    { key: 'metodologias_diferenciadas', label: 'Metodologias Diferenciadas', type: 'textarea' }
  ],
  10: [
    { key: 'criterios_avaliacao', label: 'Critérios de Avaliação', type: 'textarea' },
    { key: 'instrumentos_avaliacao', label: 'Instrumentos de Avaliação', type: 'textarea' },
    { key: 'periodicidade_avaliacao', label: 'Periodicidade de Avaliação', type: 'text' }
  ],
  11: [
    { key: 'plano_transicao', label: 'Plano de Transição', type: 'textarea' },
    { key: 'preparacao_vida_adulta', label: 'Preparação para Vida Adulta', type: 'textarea' },
    { key: 'orientacao_profissional', label: 'Orientação Profissional', type: 'textarea' }
  ]
};

// ===========================
// ESTRUTURAS PEA
// ===========================

export const PEA_MODULE_1_STRUCTURE: FieldDefinition[] = [
  { key: 'objetivo_geral', label: 'Objetivo Geral', type: 'textarea' },
  { key: 'objetivos_especificos', label: 'Objetivos Específicos', type: 'textarea' },
  { key: 'conteudos_programaticos', label: 'Conteúdos Programáticos', type: 'textarea' },
  { key: 'metodologia', label: 'Metodologia', type: 'textarea' },
  { key: 'avaliacao', label: 'Avaliação', type: 'textarea' },
  { key: 'bibliografia_basica', label: 'Bibliografia Básica', type: 'textarea' },
  { key: 'bibliografia_complementar', label: 'Bibliografia Complementar', type: 'textarea' },
  { key: 'periodicidade_avaliacao', label: 'Periodicidade de Avaliação', type: 'text' }
];

// ===========================
// ESTRUTURAS RAI
// ===========================

export const RAI_MODULE_1_SECTIONS: Record<string, FieldDefinition[]> = {
  'Níveis de Satisfação': [
    { key: 'nivel_satisfacao_disciplina', label: 'Nível de Satisfação com a Disciplina', type: 'text' },
    { key: 'nivel_satisfacao_metodologia', label: 'Nível de Satisfação com a Metodologia', type: 'text' },
    { key: 'nivel_satisfacao_aprendizagem', label: 'Nível de Satisfação com a Aprendizagem', type: 'text' }
  ],
  'Relatos de Aprendizagem': [
    { key: 'relato_aprendizagem', label: 'Relato sobre a Aprendizagem', type: 'textarea' },
    { key: 'relato_dificuldades', label: 'Relato sobre Dificuldades', type: 'textarea' }
  ],
  'Habilidades Cognitivas': [
    { key: 'atencao_concentracao', label: 'Atenção e Concentração', type: 'text' },
    { key: 'memoria', label: 'Memória', type: 'text' },
    { key: 'raciocinio_logico', label: 'Raciocínio Lógico', type: 'text' },
    { key: 'resolucao_problemas', label: 'Resolução de Problemas', type: 'text' },
    { key: 'criatividade', label: 'Criatividade', type: 'text' }
  ],
  'Habilidades Socioemocionais': [
    { key: 'autonomia', label: 'Autonomia', type: 'text' },
    { key: 'relacionamento_interpessoal', label: 'Relacionamento Interpessoal', type: 'text' },
    { key: 'trabalho_equipe', label: 'Trabalho em Equipe', type: 'text' },
    { key: 'autoestima', label: 'Autoestima', type: 'text' }
  ],
  'Considerações Finais': [
    { key: 'consideracoes_finais', label: 'Considerações Finais', type: 'textarea' },
    { key: 'recomendacoes', label: 'Recomendações', type: 'textarea' }
  ]
};
