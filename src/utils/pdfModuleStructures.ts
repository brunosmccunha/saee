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

// PAEE Módulo 3 - Perfil Sociocultural e Desenvolvimento (COMPLETO)
export const PAEE_MODULE_3_SECTIONS: Record<string, FieldDefinition[]> = {
  'Dados Pessoais': [
    { key: 'nome_completo', label: 'Nome Completo', type: 'text' },
    { key: 'data_nascimento', label: 'Data de Nascimento', type: 'date' },
    { key: 'genero', label: 'Gênero', type: 'text' },
    { key: 'genero_outro', label: 'Gênero (Outro)', type: 'text' },
    { key: 'telefone_contato', label: 'Telefone para Contato', type: 'text' },
    { key: 'email', label: 'E-mail', type: 'text' },
  ],
  'Situação Familiar': [
    { key: 'possui_filhos', label: 'Possui Filhos', type: 'text' },
    { key: 'quantidade_filhos', label: 'Quantidade de Filhos', type: 'text' },
    { key: 'beneficiario_programa_social', label: 'Beneficiário de Programa Social', type: 'text' },
    { key: 'beneficiario_outro', label: 'Outro Programa Social', type: 'text' },
    { key: 'trabalha', label: 'Trabalha', type: 'text' },
    { key: 'horario_trabalho', label: 'Horário de Trabalho', type: 'text' },
    { key: 'jornada_trabalho', label: 'Jornada de Trabalho', type: 'text' },
    { key: 'dias_trabalho', label: 'Dias de Trabalho', type: 'text' },
  ],
  'Mapa de Interesses': [
    { key: 'eu_sou', label: 'Eu Sou', type: 'text' },
    { key: 'me_sinto_melhor_quando', label: 'Me Sinto Melhor Quando', type: 'text' },
    { key: 'me_preocupa_atualmente', label: 'Me Preocupa Atualmente', type: 'text' },
    { key: 'perco_calma_quando', label: 'Perco a Calma Quando', type: 'text' },
    { key: 'fico_feliz_quando', label: 'Fico Feliz Quando', type: 'text' },
    { key: 'tenho_medo_de', label: 'Tenho Medo De', type: 'text' },
    { key: 'sinto_orgulho_quando', label: 'Sinto Orgulho Quando', type: 'text' },
    { key: 'tres_palavras', label: 'Três Palavras que me Descrevem', type: 'text' },
    { key: 'gostaria_aprender', label: 'Gostaria de Aprender', type: 'text' },
    { key: 'as_vezes_preocupado', label: 'Às Vezes me Preocupo Com', type: 'text' },
    { key: 'gostaria_de_ser', label: 'Gostaria de Ser', type: 'text' },
    { key: 'fora_escola_gosto', label: 'Fora da Escola Gosto de', type: 'text' },
    { key: 'faco_melhor', label: 'Faço Melhor', type: 'text' },
    { key: 'me_divirto_quando', label: 'Me Divirto Quando', type: 'text' },
    { key: 'penso_muito_em', label: 'Penso Muito Em', type: 'text' },
    { key: 'aprendo_melhor_quando', label: 'Aprendo Melhor Quando', type: 'text' },
    { key: 'nao_gosto_de', label: 'Não Gosto De', type: 'text' },
    { key: 'me_sinto_desafiado', label: 'Me Sinto Desafiado Quando', type: 'text' },
    { key: 'objetivos_escola', label: 'Objetivos na Escola', type: 'text' },
    { key: 'meu_sonho', label: 'Meu Sonho', type: 'text' },
    { key: 'objetivo_profissional', label: 'Objetivo Profissional', type: 'text' },
  ],
  'Autonomia - Comportamento': [
    { key: 'comportamento_casa', label: 'Comportamento em Casa', type: 'text' },
    { key: 'comportamento_casa_outro', label: 'Comportamento em Casa (Outro)', type: 'text' },
    { key: 'comportamento_responsaveis', label: 'Comportamento com Responsáveis', type: 'text' },
    { key: 'comportamento_responsaveis_outro', label: 'Comportamento com Responsáveis (Outro)', type: 'text' },
    { key: 'comportamento_irmaos', label: 'Comportamento com Irmãos', type: 'text' },
    { key: 'comportamento_irmaos_outro', label: 'Comportamento com Irmãos (Outro)', type: 'text' },
    { key: 'comportamento_outras_pessoas', label: 'Comportamento com Outras Pessoas', type: 'text' },
    { key: 'comportamento_outras_pessoas_outro', label: 'Comportamento com Outras Pessoas (Outro)', type: 'text' },
    { key: 'comportamento_escola', label: 'Comportamento na Escola', type: 'text' },
    { key: 'comportamento_escola_outro', label: 'Comportamento na Escola (Outro)', type: 'text' },
  ],
  'Lazer e Sono': [
    { key: 'preferencia_lazer', label: 'Preferência de Lazer', type: 'text' },
    { key: 'qual_lazer', label: 'Qual Lazer', type: 'text' },
    { key: 'qualidade_sono', label: 'Qualidade do Sono', type: 'text' },
  ],
  'Atividades de Vida Diária (AVDs)': [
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
    { key: 'necessita_apoio_outra_atividade', label: 'Necessita Apoio em Outra Atividade', type: 'text' },
    { key: 'qual_atividade_apoio', label: 'Qual Atividade Necessita Apoio', type: 'text' },
  ],
};

// PAEE Módulo 4 - Trajetória Escolar e Desenvolvimento (COMPLETO)
export const PAEE_MODULE_4_SECTIONS: Record<string, FieldDefinition[]> = {
  'Família': [
    { key: 'responsaveis', label: 'Responsáveis/Familiares', type: 'array' },
    { key: 'membros_convivem', label: 'Membros que Convivem', type: 'array' },
    { key: 'possui_irmaos', label: 'Possui Irmãos', type: 'text' },
    { key: 'quantidade_irmaos', label: 'Quantidade de Irmãos', type: 'text' },
    { key: 'irmaos_mais_velhos', label: 'Irmãos Mais Velhos', type: 'text' },
    { key: 'irmaos_mais_novos', label: 'Irmãos Mais Novos', type: 'text' },
    { key: 'irmao_afinidade_nome', label: 'Nome do Irmão com Maior Afinidade', type: 'text' },
    { key: 'irmao_afinidade_data_nascimento', label: 'Data de Nascimento do Irmão', type: 'date' },
    { key: 'irmao_afinidade_genero', label: 'Gênero do Irmão', type: 'text' },
    { key: 'identificacao_familiar', label: 'Identificação com Familiar', type: 'text' },
    { key: 'identificacao_quem', label: 'Com Quem se Identifica', type: 'text' },
    { key: 'relacao_negativa', label: 'Relação Negativa', type: 'text' },
    { key: 'relacao_negativa_quem', label: 'Com Quem Tem Relação Negativa', type: 'text' },
    { key: 'convivencia_pais', label: 'Convivência com os Pais', type: 'text' },
    { key: 'acompanhamento_psicologico', label: 'Acompanhamento Psicológico na Família', type: 'text' },
    { key: 'acompanhamento_grau_parentesco', label: 'Grau de Parentesco', type: 'text' },
    { key: 'acompanhamento_concluido', label: 'Acompanhamento Concluído', type: 'text' },
    { key: 'outras_deficiencias', label: 'Outras Deficiências na Família', type: 'text' },
    { key: 'outras_deficiencias_qual', label: 'Qual Deficiência', type: 'text' },
    { key: 'outras_deficiencias_grau_parentesco', label: 'Grau de Parentesco', type: 'text' },
    { key: 'falecimento_recente', label: 'Falecimento Recente na Família', type: 'text' },
    { key: 'falecimento_causa', label: 'Causa do Falecimento', type: 'text' },
    { key: 'falecimento_grau_parentesco', label: 'Grau de Parentesco do Falecido', type: 'text' },
    { key: 'expectativa_realizacoes', label: 'Expectativas e Realizações Familiares', type: 'textarea' },
    { key: 'postura_desafios', label: 'Postura Frente aos Desafios', type: 'textarea' },
    { key: 'atencao_autonomia', label: 'Atenção e Autonomia do Estudante', type: 'textarea' },
    { key: 'relacionamento_irmaos', label: 'Relacionamento com Irmãos', type: 'textarea' },
  ],
  'Contexto Socioeconômico': [
    { key: 'renda_familiar', label: 'Renda Familiar', type: 'text' },
    { key: 'acesso_livros', label: 'Acesso a Livros', type: 'text' },
    { key: 'acesso_internet', label: 'Acesso à Internet', type: 'text' },
    { key: 'acesso_televisao', label: 'Acesso à Televisão', type: 'text' },
    { key: 'acesso_outras_fontes', label: 'Acesso a Outras Fontes', type: 'text' },
    { key: 'acesso_outras_qual', label: 'Quais Outras Fontes', type: 'text' },
    { key: 'saneamento_basico', label: 'Saneamento Básico', type: 'text' },
    { key: 'banheiro', label: 'Número de Banheiros', type: 'text' },
    { key: 'computadores', label: 'Número de Computadores', type: 'text' },
    { key: 'celulares', label: 'Número de Celulares', type: 'text' },
  ],
  'Desenvolvimento': [
    { key: 'alteracao_desenvolvimento', label: 'Alteração no Desenvolvimento', type: 'text' },
    { key: 'alteracao_idade', label: 'Idade da Alteração', type: 'text' },
    { key: 'alteracao_qual', label: 'Qual Alteração', type: 'text' },
    { key: 'acompanhamento_desenvolvimento', label: 'Acompanhamento do Desenvolvimento', type: 'textarea' },
    { key: 'responsavel_higiene', label: 'Responsável pela Higiene', type: 'text' },
    { key: 'responsavel_alimentacao', label: 'Responsável pela Alimentação', type: 'text' },
    { key: 'responsavel_saude', label: 'Responsável pela Saúde', type: 'text' },
    { key: 'responsavel_estudos', label: 'Responsável pelos Estudos', type: 'text' },
    { key: 'responsavel_locomocao', label: 'Responsável pela Locomoção', type: 'text' },
  ],
  'Diagnóstico e Saúde': [
    { key: 'diagnostico_deficiencia_tea', label: 'Diagnóstico de Deficiência/TEA', type: 'text' },
    { key: 'tipo_deficiencia', label: 'Tipo de Deficiência', type: 'array' },
    { key: 'profissional_atestou', label: 'Profissional que Atestou', type: 'text' },
    { key: 'outra_hipotese_diagnostica', label: 'Outra Hipótese Diagnóstica', type: 'text' },
    { key: 'outra_hipotese_qual', label: 'Qual Hipótese', type: 'text' },
    { key: 'usa_medicamento', label: 'Usa Medicamento', type: 'text' },
    { key: 'medicamentos_quais', label: 'Quais Medicamentos', type: 'text' },
    { key: 'medicamento_efeitos_conduta', label: 'Efeitos na Conduta', type: 'text' },
    { key: 'medicamento_efeitos_concentracao', label: 'Efeitos na Concentração', type: 'text' },
    { key: 'cuidados_instituicao', label: 'Cuidados na Instituição', type: 'text' },
    { key: 'cuidados_quais', label: 'Quais Cuidados', type: 'text' },
    { key: 'alergias', label: 'Possui Alergias', type: 'text' },
    { key: 'alergias_quais', label: 'Quais Alergias', type: 'text' },
  ],
  'Acompanhamentos Externos': [
    { key: 'faz_acompanhamento', label: 'Faz Acompanhamento', type: 'text' },
    { key: 'acompanhamento_quais', label: 'Quais Acompanhamentos', type: 'text' },
    { key: 'acompanhamento_profissional', label: 'Profissional do Acompanhamento', type: 'text' },
    { key: 'acompanhamento_especificidade', label: 'Especificidade do Acompanhamento', type: 'text' },
    { key: 'acompanhamento_local', label: 'Local do Acompanhamento', type: 'text' },
    { key: 'acompanhamento_inicio', label: 'Início do Acompanhamento', type: 'text' },
    { key: 'acompanhamento_termino', label: 'Término do Acompanhamento', type: 'text' },
    { key: 'acompanhamento_contato', label: 'Contato do Profissional', type: 'text' },
  ],
  'Expectativas e Participação': [
    { key: 'expectativas_desenvolvimento', label: 'Expectativas de Desenvolvimento', type: 'textarea' },
    { key: 'nivel_participacao', label: 'Nível de Participação Familiar', type: 'text' },
    { key: 'envolvimento_projetos', label: 'Envolvimento em Projetos', type: 'text' },
    { key: 'participa_reunioes', label: 'Participa de Reuniões', type: 'text' },
    { key: 'participa_comemorações', label: 'Participa de Comemorações', type: 'text' },
    { key: 'faz_visitas', label: 'Faz Visitas à Escola', type: 'text' },
    { key: 'consciencia_direitos', label: 'Consciência dos Direitos', type: 'text' },
    { key: 'exige_garantia', label: 'Exige Garantia dos Direitos', type: 'text' },
  ],
  'Interesses e Atividades': [
    { key: 'interesse_artistico', label: 'Interesse Artístico', type: 'text' },
    { key: 'interesse_artistico_qual', label: 'Qual Interesse Artístico', type: 'text' },
    { key: 'sair_sozinho', label: 'Sai Sozinho', type: 'text' },
    { key: 'atividade_fisica', label: 'Pratica Atividade Física', type: 'text' },
    { key: 'atividade_fisica_qual', label: 'Qual Atividade Física', type: 'text' },
    { key: 'maior_desejo', label: 'Maior Desejo', type: 'textarea' },
    { key: 'objetivos_educacionais', label: 'Objetivos Educacionais', type: 'textarea' },
    { key: 'dificuldades_facilidades', label: 'Dificuldades e Facilidades', type: 'textarea' },
    { key: 'recursos_apoio', label: 'Recursos de Apoio Necessários', type: 'textarea' },
    { key: 'sugestao_auxiliar', label: 'Sugestões para Auxiliar', type: 'textarea' },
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

