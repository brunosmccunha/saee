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
    { key: 'estrategias_universalistas', label: 'Estratégias Universalistas', type: 'array' },
    { key: 'estrategias_outro', label: 'Outras Estratégias', type: 'text' },
    { key: 'condicoes_acessibilidade', label: 'Condições de Acessibilidade', type: 'array' },
    { key: 'condicoes_acessibilidade_outro', label: 'Outras Condições de Acessibilidade', type: 'text' },
    { key: 'testes_avaliativos_docente', label: 'Testes Avaliativos - Corpo Docente', type: 'textarea' },
    { key: 'testes_avaliativos_aee', label: 'Testes Avaliativos - AEE', type: 'textarea' }
  ],
  8: [
    { key: 'disciplinas_nomes', label: 'Disciplinas Selecionadas para Adaptação', type: 'array' }
  ],
  9: [
    { key: 'equipe_docente', label: 'Equipe Docente', type: 'array', section: 'Equipe de Elaboração' },
    { key: 'equipe_docente_outro', label: 'Outros Membros Docentes', type: 'text', section: 'Equipe de Elaboração' },
    { key: 'equipe_gestao', label: 'Equipe de Gestão', type: 'array', section: 'Equipe de Elaboração' },
    { key: 'equipe_gestao_outro', label: 'Outros Membros da Gestão', type: 'text', section: 'Equipe de Elaboração' },
    { key: 'equipe_multidisciplinar', label: 'Equipe Multidisciplinar', type: 'array', section: 'Equipe de Elaboração' },
    { key: 'equipe_multidisciplinar_outro', label: 'Outros Profissionais Multidisciplinares', type: 'text', section: 'Equipe de Elaboração' },
    { key: 'equipe_apoio', label: 'Equipe de Apoio Escolar', type: 'array', section: 'Equipe de Elaboração' },
    { key: 'equipe_apoio_outro', label: 'Outros Membros de Apoio', type: 'text', section: 'Equipe de Elaboração' },
    { key: 'familia_responsaveis', label: 'Família/Responsáveis', type: 'array', section: 'Equipe de Elaboração' },
    { key: 'familia_responsaveis_outros', label: 'Outros Familiares', type: 'text', section: 'Equipe de Elaboração' }
  ],
  10: [
    { key: 'turma', label: 'Turma', type: 'text', section: 'Participação' },
    { key: 'participacao_sala', label: 'Participação na Sala', type: 'text', section: 'Participação' },
    { key: 'participacao_sala_outros', label: 'Outros (Participação)', type: 'text', section: 'Participação' },
    { key: 'interacao_estudantes', label: 'Interação com Estudantes', type: 'array', section: 'Participação' },
    { key: 'interacao_estudantes_outros', label: 'Observações Adicionais', type: 'text', section: 'Participação' },
    { key: 'caracteristicas_estudante', label: 'Características do Estudante', type: 'array', section: 'Caracterização' }
  ],
  11: [
    // Aba 1: Adequações
    { key: 'adequacoes_organizacionais_necessidade', label: 'Necessidade de Adequação Organizacional', type: 'text', section: 'Adequações Organizacionais' },
    { key: 'adequacoes_organizacionais_tipos', label: 'Tipos de Adequação', type: 'array', section: 'Adequações Organizacionais' },
    { key: 'adequacoes_organizacionais_outros', label: 'Outras Adequações', type: 'text', section: 'Adequações Organizacionais' },
    
    // Aba 2: Objetivos
    { key: 'objetivos_diferenciacoes', label: 'Diferenciações nos Objetivos', type: 'text', section: 'Objetivos e Metas' },
    { key: 'objetivos_tipos', label: 'Tipos de Diferenciação', type: 'array', section: 'Objetivos e Metas' },
    { key: 'objetivos_tipos_outros', label: 'Outros Tipos', type: 'text', section: 'Objetivos e Metas' },
    { key: 'objetivos_pontos_contemplados', label: 'Pontos Contemplados', type: 'array', section: 'Objetivos e Metas' },
    { key: 'objetivos_pontos_outros', label: 'Outros Pontos', type: 'text', section: 'Objetivos e Metas' },
    { key: 'objetivo_original', label: 'Objetivo Original', type: 'textarea', section: 'Objetivos e Metas' },
    { key: 'objetivo_alterado', label: 'Objetivo Alterado', type: 'textarea', section: 'Objetivos e Metas' },
    { key: 'meta_curto_prazo', label: 'Meta de Curto Prazo', type: 'textarea', section: 'Objetivos e Metas' },
    { key: 'meta_medio_prazo', label: 'Meta de Médio Prazo', type: 'textarea', section: 'Objetivos e Metas' },
    { key: 'meta_longo_prazo', label: 'Meta de Longo Prazo', type: 'textarea', section: 'Objetivos e Metas' },
    
    // Aba 3: Conteúdo e Metodologia
    { key: 'conteudo_modificacoes', label: 'Modificações de Conteúdo', type: 'text', section: 'Conteúdo e Metodologia' },
    { key: 'conteudo_tipos', label: 'Tipos de Modificação de Conteúdo', type: 'array', section: 'Conteúdo e Metodologia' },
    { key: 'conteudo_tipos_outros', label: 'Outros Tipos de Modificação', type: 'text', section: 'Conteúdo e Metodologia' },
    { key: 'conteudo_original_alterado', label: 'Conteúdo Original vs Alterado', type: 'textarea', section: 'Conteúdo e Metodologia' },
    { key: 'metodologia_diferenciacoes', label: 'Diferenciações Metodológicas', type: 'text', section: 'Conteúdo e Metodologia' },
    { key: 'metodologia_tipos', label: 'Tipos de Metodologia', type: 'array', section: 'Conteúdo e Metodologia' },
    { key: 'metodologia_tipos_outros', label: 'Outros Tipos Metodológicos', type: 'text', section: 'Conteúdo e Metodologia' },
    
    // Aba 4: Reforços e Suportes
    { key: 'reforcos_frequencia', label: 'Frequência de Reforços', type: 'text', section: 'Reforços e Suportes' },
    { key: 'reforcos_tipos', label: 'Tipos de Reforços', type: 'array', section: 'Reforços e Suportes' },
    { key: 'reforcos_tipos_outros', label: 'Outros Reforços', type: 'text', section: 'Reforços e Suportes' },
    { key: 'suportes_orientacao_verbal_por', label: 'Orientação Verbal por', type: 'text', section: 'Reforços e Suportes' },
    { key: 'suportes_dica_visual_por', label: 'Dica Visual por', type: 'text', section: 'Reforços e Suportes' },
    { key: 'suportes_ajuda_fisica_por', label: 'Ajuda Física por', type: 'text', section: 'Reforços e Suportes' },
    { key: 'suportes_outro', label: 'Outros Suportes', type: 'text', section: 'Reforços e Suportes' },
    
    // Aba 5: Estratégias de Escrita
    { key: 'estrategias_escrita', label: 'Estratégias de Escrita', type: 'array', section: 'Estratégias de Escrita' },
    { key: 'estrategias_escrita_outro', label: 'Outras Estratégias de Escrita', type: 'text', section: 'Estratégias de Escrita' },
    
    // Aba 6: Comunicação
    { key: 'recursos_comunicacao', label: 'Recursos de Comunicação', type: 'array', section: 'Comunicação Alternativa' },
    
    // Aba 7: Materiais e Recursos
    { key: 'materiais_alteracoes', label: 'Alterações em Materiais', type: 'text', section: 'Materiais e Recursos' },
    { key: 'materiais_tipos', label: 'Tipos de Materiais', type: 'array', section: 'Materiais e Recursos' },
    { key: 'materiais_outros', label: 'Outros Materiais', type: 'text', section: 'Materiais e Recursos' },
    { key: 'materiais_frequencia', label: 'Frequência de Uso de Materiais', type: 'text', section: 'Materiais e Recursos' },
    { key: 'materiais_procedencia', label: 'Procedência dos Materiais', type: 'text', section: 'Materiais e Recursos' },
    { key: 'recursos_existentes', label: 'Recursos Existentes', type: 'array', section: 'Materiais e Recursos' },
    { key: 'recursos_existentes_outros', label: 'Outros Recursos Existentes', type: 'text', section: 'Materiais e Recursos' },
    { key: 'recursos_necessarios_novos', label: 'Novos Recursos Necessários', type: 'text', section: 'Materiais e Recursos' },
    { key: 'recursos_necessarios_qual', label: 'Quais Recursos Novos', type: 'text', section: 'Materiais e Recursos' },
    { key: 'recursos_justificativa', label: 'Justificativa dos Recursos', type: 'textarea', section: 'Materiais e Recursos' },
    { key: 'recursos_como_obter', label: 'Como Obter Recursos', type: 'textarea', section: 'Materiais e Recursos' },
    { key: 'recursos_treinamento', label: 'Treinamento Necessário', type: 'textarea', section: 'Materiais e Recursos' },
    
    // Aba 8: Avaliação
    { key: 'avaliacao_frequencia_estudante', label: 'Frequência de Avaliação do Estudante', type: 'text', section: 'Avaliação' },
    { key: 'avaliacao_frequencia_outros', label: 'Outras Frequências de Avaliação', type: 'text', section: 'Avaliação' },
    { key: 'avaliacao_desempenho', label: 'Avaliação de Desempenho', type: 'text', section: 'Avaliação' },
    { key: 'avaliacao_desempenho_outros', label: 'Outros Critérios de Desempenho', type: 'text', section: 'Avaliação' },
    { key: 'avaliacao_alteracoes', label: 'Alterações na Avaliação', type: 'array', section: 'Avaliação' },
    { key: 'avaliacao_alteracoes_outros', label: 'Outras Alterações', type: 'text', section: 'Avaliação' },
    { key: 'avaliacao_escritas_modificacoes', label: 'Modificações em Avaliações Escritas', type: 'array', section: 'Avaliação' },
    { key: 'avaliacao_escritas_outros', label: 'Outras Modificações em Avaliações', type: 'text', section: 'Avaliação' },
    
    // Aba 9: Serviços Extraclasse
    { key: 'servicos_extraclasse', label: 'Serviços Extraclasse', type: 'array', section: 'Serviços Extraclasse' },
    { key: 'servicos_extraclasse_outros', label: 'Outros Serviços', type: 'text', section: 'Serviços Extraclasse' },
    
    // Aba 10: Prazo
    { key: 'periodicidade_avaliacao', label: 'Periodicidade de Avaliação', type: 'text', section: 'Prazo e Periodicidade' },
    { key: 'dias_aviso_antecipado', label: 'Dias de Aviso Antecipado', type: 'number', section: 'Prazo e Periodicidade' }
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
    { key: 'satisfacao_objetivos', label: 'Alcance dos Objetivos', type: 'text' },
    { key: 'satisfacao_metodologia', label: 'Adequação da Metodologia', type: 'text' },
    { key: 'satisfacao_recursos', label: 'Adequação dos Recursos', type: 'text' }
  ],
  'Relatos de Aprendizagem': [
    { key: 'relato_avancos', label: 'Avanços na Aprendizagem', type: 'textarea' },
    { key: 'relato_dificuldades', label: 'Dificuldades na Aprendizagem', type: 'textarea' }
  ],
  'Habilidades Cognitivas e Socioemocionais': [
    { key: 'habilidade_atencao', label: 'Atenção/Concentração', type: 'text' },
    { key: 'habilidade_criatividade', label: 'Criatividade', type: 'text' },
    { key: 'habilidade_organizacao', label: 'Organização', type: 'text' },
    { key: 'habilidade_autonomia', label: 'Autonomia', type: 'text' },
    { key: 'habilidade_proatividade', label: 'Proatividade', type: 'text' },
    { key: 'habilidade_frustracao', label: 'Gestão da Frustração', type: 'text' },
    { key: 'habilidade_empatia', label: 'Empatia', type: 'text' },
    { key: 'habilidade_autoestima', label: 'Autoestima', type: 'text' },
    { key: 'habilidade_etica', label: 'Ética', type: 'text' }
  ],
  'Considerações Finais': [
    { key: 'consideracoes_finais', label: 'Considerações Finais', type: 'textarea' }
  ]
};
