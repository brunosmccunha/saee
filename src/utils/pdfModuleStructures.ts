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

// PAEE (Plano de Atendimento Educacional Especializado) Module Structures
export const PAEE_MODULE_1_STRUCTURE: FieldDefinition[] = [
  { key: 'nome', label: 'Nome do Estudante', type: 'text' },
  { key: 'data_nascimento', label: 'Data de Nascimento', type: 'date' },
  { key: 'idade', label: 'Idade', type: 'text' },
  { key: 'sexo', label: 'Sexo', type: 'text' },
  { key: 'cpf', label: 'CPF', type: 'text' },
  { key: 'rg', label: 'RG', type: 'text' },
  { key: 'orgao_expedidor', label: 'Órgão Expedidor', type: 'text' },
  { key: 'sus', label: 'Cartão SUS', type: 'text' },
  { key: 'nis', label: 'NIS', type: 'text' },
  { key: 'endereco', label: 'Endereço', type: 'text' },
  { key: 'bairro', label: 'Bairro', type: 'text' },
  { key: 'cidade', label: 'Cidade', type: 'text' },
  { key: 'estado', label: 'Estado', type: 'text' },
  { key: 'cep', label: 'CEP', type: 'text' },
  { key: 'telefone', label: 'Telefone', type: 'text' },
  { key: 'email', label: 'E-mail', type: 'text' },
];

// PAEE Módulo 2 - Autoconhecimento
export const PAEE_MODULE_2_SECTIONS: Record<string, FieldDefinition[]> = {
  'Informações Pessoais': [
    { key: 'nome_completo', label: 'Nome Completo', type: 'text' },
    { key: 'data_nascimento', label: 'Data de Nascimento', type: 'date' },
    { key: 'genero', label: 'Gênero', type: 'text' },
    { key: 'genero_outro', label: 'Gênero (Outro)', type: 'text' },
  ],
  'Autoconhecimento': [
    { key: 'eu_sou', label: 'Eu sou', type: 'array' },
    { key: 'me_sinto_melhor_quando', label: 'Me sinto melhor quando', type: 'array' },
    { key: 'gosto_de', label: 'Gosto de', type: 'array' },
    { key: 'nao_gosto_de', label: 'Não gosto de', type: 'array' },
    { key: 'tenho_medo_de', label: 'Tenho medo de', type: 'array' },
    { key: 'comunicacao_preferencial', label: 'Comunicação Preferencial', type: 'text' },
  ],
  'Comportamento': [
    { key: 'quando_fico_bravo', label: 'Quando fico bravo(a)', type: 'array' },
    { key: 'quando_fico_feliz', label: 'Quando fico feliz', type: 'array' },
  ],
  'Lazer e Interesses': [
    { key: 'gosto_de_brincar', label: 'Gosto de brincar de', type: 'array' },
    { key: 'onde_gosto_ir', label: 'Onde gosto de ir', type: 'array' },
  ],
  'Atividades Diárias': [
    { key: 'faco_sozinho', label: 'Faço sozinho(a)', type: 'array' },
    { key: 'faco_com_ajuda', label: 'Faço com ajuda', type: 'array' },
  ],
};

// PAEE Módulo 5 - Perfil do Estudante
export const PAEE_MODULE_5_SECTIONS: Record<string, FieldDefinition[]> = {
  'Comunicação': [
    { key: 'forma_comunicacao', label: 'Forma de Comunicação', type: 'array' },
    { key: 'comunicacao_outro', label: 'Outra Forma', type: 'text' },
  ],
  'Locomoção': [
    { key: 'locomocao_independente', label: 'Locomoção Independente', type: 'text' },
    { key: 'usa_auxiliares', label: 'Usa Auxiliares de Locomoção', type: 'text' },
  ],
  'Mobilidade': [
    { key: 'mobilidade_cadeira_rodas', label: 'Usa Cadeira de Rodas', type: 'text' },
    { key: 'mobilidade_muletas', label: 'Usa Muletas', type: 'text' },
  ],
};

// PAEE Módulo 6 - Complementação
export const PAEE_MODULE_6_SECTIONS: Record<string, FieldDefinition[]> = {
  'Informações Complementares': [
    { key: 'observacoes_gerais', label: 'Observações Gerais', type: 'textarea' },
    { key: 'necessidades_especiais', label: 'Necessidades Especiais', type: 'textarea' },
  ],
};

// PAEE Módulo 3 - Perfil Sociocultural e Desenvolvimento
export const PAEE_MODULE_3_SECTIONS: Record<string, FieldDefinition[]> = {
  'Responsáveis/Familiares': [
    { key: 'responsaveis', label: 'Responsáveis', type: 'array' },
  ],
  'Composição Familiar': [
    { key: 'membros_convivem', label: 'Com quem convive', type: 'array' },
    { key: 'membros_convivem_outros', label: 'Outros membros', type: 'text' },
    { key: 'possui_irmaos', label: 'Possui irmãos', type: 'text' },
    { key: 'quantidade_irmaos', label: 'Quantidade de irmãos', type: 'text' },
    { key: 'irmaos_mais_velhos', label: 'Irmãos mais velhos', type: 'text' },
    { key: 'irmaos_mais_novos', label: 'Irmãos mais novos', type: 'text' },
  ],
  'Relações Familiares': [
    { key: 'identificacao_familiar', label: 'Identificação familiar', type: 'text' },
    { key: 'identificacao_quem', label: 'Com quem se identifica', type: 'text' },
    { key: 'relacao_negativa', label: 'Relação negativa', type: 'text' },
    { key: 'relacao_negativa_quem', label: 'Com quem', type: 'text' },
    { key: 'convivencia_pais', label: 'Convivência com os pais', type: 'text' },
  ],
  'Saúde': [
    { key: 'diagnostico_deficiencia_tea', label: 'Diagnóstico de Deficiência/TEA', type: 'text' },
    { key: 'tipo_deficiencia', label: 'Tipo de Deficiência', type: 'array' },
    { key: 'profissional_atestou', label: 'Profissional que atestou', type: 'array' },
    { key: 'outra_hipotese_diagnostica', label: 'Outra hipótese diagnóstica', type: 'text' },
    { key: 'outra_hipotese_qual', label: 'Qual hipótese', type: 'text' },
    { key: 'usa_medicamento', label: 'Usa medicamento', type: 'text' },
    { key: 'medicamentos_quais', label: 'Quais medicamentos', type: 'text' },
    { key: 'medicamento_efeitos_conduta', label: 'Efeitos na conduta', type: 'text' },
    { key: 'medicamento_efeitos_concentracao', label: 'Efeitos na concentração', type: 'text' },
    { key: 'cuidados_instituicao', label: 'Cuidados na instituição', type: 'text' },
    { key: 'cuidados_quais', label: 'Quais cuidados', type: 'text' },
    { key: 'alergias', label: 'Possui alergias', type: 'text' },
    { key: 'alergias_quais', label: 'Quais alergias', type: 'text' },
  ],
  'Acompanhamentos': [
    { key: 'faz_acompanhamento', label: 'Faz acompanhamento', type: 'text' },
    { key: 'acompanhamento_quais', label: 'Quais acompanhamentos', type: 'text' },
    { key: 'acompanhamento_profissional', label: 'Profissional', type: 'text' },
    { key: 'acompanhamento_especificidade', label: 'Especificidade', type: 'text' },
    { key: 'acompanhamento_local', label: 'Local', type: 'text' },
    { key: 'acompanhamento_inicio', label: 'Data de início', type: 'text' },
    { key: 'acompanhamento_termino', label: 'Data de término', type: 'text' },
    { key: 'acompanhamento_contato', label: 'Contato', type: 'text' },
  ],
  'Contexto Socioeconômico': [
    { key: 'renda_familiar', label: 'Renda familiar', type: 'text' },
    { key: 'acesso_livros', label: 'Acesso a livros', type: 'text' },
    { key: 'acesso_internet', label: 'Acesso à internet', type: 'text' },
    { key: 'acesso_televisao', label: 'Acesso à televisão', type: 'text' },
    { key: 'saneamento_basico', label: 'Saneamento básico', type: 'text' },
    { key: 'banheiro', label: 'Banheiro', type: 'text' },
    { key: 'computadores', label: 'Computadores', type: 'text' },
    { key: 'celulares', label: 'Celulares', type: 'text' },
  ],
  'Participação Familiar': [
    { key: 'nivel_participacao', label: 'Nível de participação', type: 'text' },
    { key: 'envolvimento_projetos', label: 'Envolvimento em projetos', type: 'text' },
    { key: 'participa_reunioes', label: 'Participa de reuniões', type: 'text' },
    { key: 'faz_visitas', label: 'Faz visitas', type: 'text' },
  ],
};

// PAEE Módulo 4 - Trajetória Escolar
export const PAEE_MODULE_4_SECTIONS: Record<string, FieldDefinition[]> = {
  'Creche': [
    { key: 'frequentou_creche', label: 'Frequentou creche', type: 'text' },
    { key: 'creche_instituicao', label: 'Instituição', type: 'text' },
    { key: 'creche_periodo_inicio', label: 'Período início', type: 'text' },
    { key: 'creche_periodo_fim', label: 'Período fim', type: 'text' },
  ],
  'Pré-escola': [
    { key: 'frequentou_preescola', label: 'Frequentou pré-escola', type: 'text' },
    { key: 'preescola_instituicao', label: 'Instituição', type: 'text' },
    { key: 'preescola_periodo_inicio', label: 'Período início', type: 'text' },
    { key: 'preescola_periodo_fim', label: 'Período fim', type: 'text' },
  ],
  'Alfabetização': [
    { key: 'alfabetizado_onde', label: 'Onde foi alfabetizado', type: 'textarea' },
  ],
  'Trajetória Escolar': [
    { key: 'quantas_escolas', label: 'Quantas escolas passou', type: 'text' },
    { key: 'ultima_escola_nome', label: 'Nome da última escola', type: 'text' },
    { key: 'ultima_escola_endereco', label: 'Endereço', type: 'text' },
    { key: 'ultima_escola_ano_ingresso', label: 'Ano de ingresso', type: 'text' },
    { key: 'ultima_escola_idade_entrada', label: 'Idade de entrada', type: 'text' },
    { key: 'ultima_escola_periodo_permanencia', label: 'Período de permanência', type: 'text' },
    { key: 'ultima_escola_ano_saida', label: 'Ano de saída', type: 'text' },
  ],
  'Reprovação': [
    { key: 'ja_reprovou', label: 'Já reprovou', type: 'text' },
    { key: 'reprovou_quantas_vezes', label: 'Quantas vezes', type: 'text' },
    { key: 'reprovou_serie_ano', label: 'Série/Ano', type: 'text' },
    { key: 'retencao', label: 'Retenção', type: 'text' },
    { key: 'retencao_quantas', label: 'Quantas retenções', type: 'text' },
    { key: 'retencao_anos', label: 'Em quais anos', type: 'text' },
  ],
  'Atendimento Educacional Especializado (AEE)': [
    { key: 'recebeu_aee', label: 'Recebeu AEE', type: 'text' },
    { key: 'aee_onde', label: 'Onde', type: 'text' },
    { key: 'aee_periodo', label: 'Período', type: 'text' },
  ],
  'Sala de Recursos Multifuncionais (SRM)': [
    { key: 'usava_srm', label: 'Usava SRM', type: 'text' },
    { key: 'srm_frequencia', label: 'Frequência', type: 'text' },
    { key: 'srm_motivo_aee', label: 'Motivo do encaminhamento', type: 'textarea' },
    { key: 'srm_mudancas', label: 'Mudanças percebidas', type: 'textarea' },
  ],
  'Acompanhamento em Casa': [
    { key: 'acompanhamento_escolar', label: 'Tinha acompanhamento escolar', type: 'text' },
    { key: 'professor_em_sala', label: 'Professor em sala', type: 'text' },
    { key: 'estudava_sozinho', label: 'Estudava sozinho', type: 'text' },
    { key: 'especialidade_acompanhamento', label: 'Especialidade do acompanhamento', type: 'text' },
  ],
  'Observações': [
    { key: 'observacoes_familia', label: 'Observações da família', type: 'textarea' },
  ],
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
  'Níveis de Satisfação da Aplicação do PEI': [
    { key: 'satisfacao_objetivos', label: 'Alcance do(s) objetivo(s) de aprendizagem', type: 'text' },
    { key: 'satisfacao_metodologia', label: 'Adequação da metodologia', type: 'text' },
    { key: 'satisfacao_recursos', label: 'Adequação dos recursos didáticos', type: 'text' },
  ],
  'Relatos de Aprendizagem': [
    { key: 'relato_avancos', label: 'Relato dos avanços na aprendizagem', type: 'textarea' },
    { key: 'relato_dificuldades', label: 'Relato das dificuldades na aprendizagem', type: 'textarea' },
  ],
  'Observação das Habilidades Cognitivas/Socioemocionais': [
    { key: 'habilidade_atencao', label: 'Atenção/concentração', type: 'text' },
    { key: 'habilidade_criatividade', label: 'Criatividade', type: 'text' },
    { key: 'habilidade_organizacao', label: 'Organização', type: 'text' },
    { key: 'habilidade_autonomia', label: 'Autonomia', type: 'text' },
    { key: 'habilidade_proatividade', label: 'Proatividade', type: 'text' },
    { key: 'habilidade_frustracao', label: 'Frustração', type: 'text' },
    { key: 'habilidade_empatia', label: 'Empatia', type: 'text' },
    { key: 'habilidade_autoestima', label: 'Autoestima', type: 'text' },
    { key: 'habilidade_etica', label: 'Ética', type: 'text' },
  ],
  'ASPECTOS OBSERVADOS - Relacionamento': [
    { key: 'aspectos_relacionamento', label: 'Relacionamento', type: 'text' },
    { key: 'aspectos_relacionamento_outros_texto', label: 'Outros relacionamentos', type: 'text' },
    { key: 'aspectos_relacionamento_comentario', label: 'Comentário sobre relacionamento', type: 'textarea' },
  ],
  'ASPECTOS OBSERVADOS - Principais Habilidades Cognitivas': [
    { key: 'aspectos_cognitivas', label: 'Habilidades cognitivas observadas', type: 'text' },
    { key: 'aspectos_cognitivas_outros_texto', label: 'Outras habilidades cognitivas', type: 'text' },
    { key: 'aspectos_cognitivas_comentario', label: 'Comentário sobre habilidades cognitivas', type: 'textarea' },
  ],
  'ASPECTOS OBSERVADOS - Principais Habilidades Socioemocionais': [
    { key: 'aspectos_socioemocionais', label: 'Habilidades socioemocionais observadas', type: 'text' },
    { key: 'aspectos_socioemocionais_outros_texto', label: 'Outras habilidades socioemocionais', type: 'text' },
    { key: 'aspectos_socioemocionais_comentario', label: 'Comentário sobre habilidades socioemocionais', type: 'textarea' },
  ],
  'Contexto e Desenvolvimento do Estudante': [
    { key: 'avancos_gerais', label: 'Avanços gerais do estudante no período', type: 'textarea' },
    { key: 'dificuldades_aprendizagem_observadas', label: 'Dificuldades de aprendizagem observadas', type: 'textarea' },
    { key: 'fatores_externos', label: 'Fatores externos influenciando o processo escolar', type: 'textarea' },
  ],
  'Habilidades e Competências Desenvolvidas': [
    { key: 'habilidades_desenvolvidas', label: 'Habilidades desenvolvidas no componente curricular', type: 'array' },
  ],
  'Considerações Finais': [
    { key: 'consideracoes_finais', label: 'Considerações finais', type: 'textarea' },
  ],
  'PARECER': [
    { key: 'parecer', label: 'Parecer final', type: 'textarea' },
  ],
};

