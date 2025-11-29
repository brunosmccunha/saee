// Formatadores de campos para PDFs

// ===========================
// FORMATADORES GENÉRICOS
// ===========================

/**
 * Converte chaves técnicas em labels humanizadas
 * Exemplo: campo_exemplo → Campo Exemplo
 */
export const formatLabel = (key: string): string => {
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (l) => l.toUpperCase())
    .trim();
};

/**
 * Verifica se um valor é considerado "válido" para exibição
 */
export const hasValue = (value: any): boolean => {
  if (value === null || value === undefined || value === '') return false;
  if (Array.isArray(value) && value.length === 0) return false;
  if (typeof value === 'object' && Object.keys(value).length === 0) return false;
  return true;
};

/**
 * Formata campo de texto genérico com fallbacks robustos
 */
export const formatTextField = (value: any): string => {
  // Tratar null, undefined, strings vazias
  if (value === null || value === undefined || value === '') return '-';
  
  // Tratar booleanos reais
  if (typeof value === 'boolean') return value ? 'Sim' : 'Não';
  
  // Converter para string e normalizar
  const str = String(value).trim();
  if (str === '') return '-';
  const lower = str.toLowerCase();
  
  // Tratar variações de sim/não que chegam como texto
  if (lower === 'sim' || lower === 'true') return 'Sim';
  if (lower === 'nao' || lower === 'não' || lower === 'false') return 'Não';
  
  return str;
};

/**
 * Formata arrays com filtro de valores vazios
 */
export const formatArrayField = (value: any): string => {
  if (!value) return '-';
  if (!Array.isArray(value)) return formatTextField(value);
  if (value.length === 0) return '-';
  
  // Filtrar itens vazios e formatar
  const filtered = value
    .map(item => formatTextField(item))
    .filter(item => item !== '-');
  
  return filtered.length > 0 ? filtered.join(', ') : '-';
};

/**
 * Formata datas com tratamento de erros
 */
export const formatDateField = (value: string): string => {
  if (!value || value === '') return '-';
  
  try {
    const date = new Date(value);
    // Verificar se é data válida
    if (isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('pt-BR');
  } catch {
    return '-';
  }
};

/**
 * Formata booleanos e variações
 */
export const formatBooleanField = (value: any): string => {
  if (value === null || value === undefined || value === '') return '-';
  if (value === 'sim' || value === true || value === 'true') return 'Sim';
  if (value === 'nao' || value === 'não' || value === false || value === 'false') return 'Não';
  return String(value);
};

export const formatSatisfactionLevel = (value: string): string => {
  const satisfactionMap: Record<string, string> = {
    'muito_satisfeito': 'Muito satisfeito',
    'satisfeito': 'Satisfeito',
    'insatisfeito': 'Insatisfeito',
    'muito_insatisfeito': 'Muito insatisfeito'
  };
  return satisfactionMap[value] || value || '-';
};

// ===========================
// MAPEAMENTOS DE RÓTULOS PAEE
// ===========================

export const PAEE_MODULE_1_LABELS: Record<string, string> = {
  ano_ingresso: 'Ano de Ingresso',
  escolaridade_atual: 'Escolaridade Atual',
  situacao_academica: 'Situação Acadêmica',
  motivo_encaminhamento: 'Motivo do Encaminhamento',
  motivo_outro: 'Especificação do Motivo'
};

export const PAEE_MODULE_3_LABELS: Record<string, string> = {
  // Dados Pessoais
  nome_completo: 'Nome Completo',
  data_nascimento: 'Data de Nascimento',
  genero: 'Gênero',
  genero_outro: 'Gênero (Outro)',
  telefone_contato: 'Telefone para Contato',
  email: 'E-mail',
  
  // Situação Familiar
  possui_filhos: 'Possui Filhos',
  quantidade_filhos: 'Quantidade de Filhos',
  beneficiario_programa_social: 'Beneficiário de Programa Social',
  beneficiario_outro: 'Outro Programa Social',
  trabalha: 'Trabalha',
  horario_trabalho: 'Horário de Trabalho',
  jornada_trabalho: 'Jornada de Trabalho',
  dias_trabalho: 'Dias de Trabalho',
  
  // Mapa de Interesses
  eu_sou: 'Eu Sou',
  me_sinto_melhor_quando: 'Me Sinto Melhor Quando',
  me_preocupa_atualmente: 'Me Preocupa Atualmente',
  perco_calma_quando: 'Perco a Calma Quando',
  fico_feliz_quando: 'Fico Feliz Quando',
  tenho_medo_de: 'Tenho Medo De',
  sinto_orgulho_quando: 'Sinto Orgulho Quando',
  tres_palavras: 'Três Palavras que me Descrevem',
  gostaria_aprender: 'Gostaria de Aprender',
  as_vezes_preocupado: 'Às Vezes me Preocupo Com',
  gostaria_de_ser: 'Gostaria de Ser',
  fora_escola_gosto: 'Fora da Escola Gosto de',
  faco_melhor: 'Faço Melhor',
  me_divirto_quando: 'Me Divirto Quando',
  penso_muito_em: 'Penso Muito Em',
  aprendo_melhor_quando: 'Aprendo Melhor Quando',
  nao_gosto_de: 'Não Gosto De',
  me_sinto_desafiado: 'Me Sinto Desafiado Quando',
  objetivos_escola: 'Objetivos na Escola',
  meu_sonho: 'Meu Sonho',
  objetivo_profissional: 'Objetivo Profissional',
  
  // Autonomia - Comportamento
  comportamento_casa: 'Comportamento em Casa',
  comportamento_casa_outro: 'Comportamento em Casa (Outro)',
  comportamento_responsaveis: 'Comportamento com Responsáveis',
  comportamento_responsaveis_outro: 'Comportamento com Responsáveis (Outro)',
  comportamento_irmaos: 'Comportamento com Irmãos',
  comportamento_irmaos_outro: 'Comportamento com Irmãos (Outro)',
  comportamento_outras_pessoas: 'Comportamento com Outras Pessoas',
  comportamento_outras_pessoas_outro: 'Comportamento com Outras Pessoas (Outro)',
  comportamento_escola: 'Comportamento na Escola',
  comportamento_escola_outro: 'Comportamento na Escola (Outro)',
  
  // Lazer e Sono
  preferencia_lazer: 'Preferência de Lazer',
  qual_lazer: 'Qual Lazer',
  qualidade_sono: 'Qualidade do Sono',
  
  // AVDs
  alimentar_se: 'Alimentar-se',
  dormir: 'Dormir',
  acordar: 'Acordar',
  locomover_casa: 'Locomover-se em Casa',
  utilizar_banheiro: 'Utilizar Banheiro',
  escovar_dentes: 'Escovar Dentes',
  tomar_banho: 'Tomar Banho',
  vestir_se: 'Vestir-se',
  estudar: 'Estudar',
  organizar_limpar_lar: 'Organizar/Limpar o Lar',
  organizar_material_escolar: 'Organizar Material Escolar',
  sair_casa_sozinho: 'Sair de Casa Sozinho',
  ir_casa_parentes: 'Ir à Casa de Parentes',
  ir_passeios: 'Ir a Passeios',
  ir_escola: 'Ir à Escola',
  interagir_pares: 'Interagir com Pares',
  necessita_apoio_outra_atividade: 'Necessita Apoio em Outra Atividade',
  qual_atividade_apoio: 'Qual Atividade Necessita Apoio'
};

export const PAEE_MODULE_4_LABELS: Record<string, string> = {
  // Família
  responsaveis: 'Responsáveis/Familiares',
  membros_convivem: 'Membros que Convivem',
  possui_irmaos: 'Possui Irmãos',
  quantidade_irmaos: 'Quantidade de Irmãos',
  irmaos_mais_velhos: 'Irmãos Mais Velhos',
  irmaos_mais_novos: 'Irmãos Mais Novos',
  irmao_afinidade_nome: 'Nome do Irmão com Maior Afinidade',
  irmao_afinidade_data_nascimento: 'Data de Nascimento do Irmão',
  irmao_afinidade_genero: 'Gênero do Irmão',
  identificacao_familiar: 'Identificação com Familiar',
  identificacao_quem: 'Com Quem se Identifica',
  relacao_negativa: 'Relação Negativa',
  relacao_negativa_quem: 'Com Quem Tem Relação Negativa',
  convivencia_pais: 'Convivência com os Pais',
  acompanhamento_psicologico: 'Acompanhamento Psicológico na Família',
  acompanhamento_grau_parentesco: 'Grau de Parentesco',
  acompanhamento_concluido: 'Acompanhamento Concluído',
  outras_deficiencias: 'Outras Deficiências na Família',
  outras_deficiencias_qual: 'Qual Deficiência',
  outras_deficiencias_grau_parentesco: 'Grau de Parentesco',
  falecimento_recente: 'Falecimento Recente na Família',
  falecimento_causa: 'Causa do Falecimento',
  falecimento_grau_parentesco: 'Grau de Parentesco do Falecido',
  expectativa_realizacoes: 'Expectativas e Realizações Familiares',
  postura_desafios: 'Postura Frente aos Desafios',
  atencao_autonomia: 'Atenção e Autonomia do Estudante',
  relacionamento_irmaos: 'Relacionamento com Irmãos',
  renda_familiar: 'Renda Familiar',
  acesso_livros: 'Acesso a Livros',
  acesso_internet: 'Acesso à Internet',
  acesso_televisao: 'Acesso à Televisão',
  acesso_outras_fontes: 'Acesso a Outras Fontes',
  acesso_outras_qual: 'Quais Outras Fontes',
  saneamento_basico: 'Saneamento Básico',
  banheiro: 'Número de Banheiros',
  computadores: 'Número de Computadores',
  celulares: 'Número de Celulares',
  
  // Desenvolvimento
  alteracao_desenvolvimento: 'Alteração no Desenvolvimento',
  alteracao_idade: 'Idade da Alteração',
  alteracao_qual: 'Qual Alteração',
  acompanhamento_desenvolvimento: 'Acompanhamento do Desenvolvimento',
  responsavel_higiene: 'Responsável pela Higiene',
  responsavel_alimentacao: 'Responsável pela Alimentação',
  responsavel_saude: 'Responsável pela Saúde',
  responsavel_estudos: 'Responsável pelos Estudos',
  responsavel_locomocao: 'Responsável pela Locomoção',
  diagnostico_deficiencia_tea: 'Diagnóstico de Deficiência/TEA',
  tipo_deficiencia: 'Tipo de Deficiência',
  profissional_atestou: 'Profissional que Atestou',
  outra_hipotese_diagnostica: 'Outra Hipótese Diagnóstica',
  outra_hipotese_qual: 'Qual Hipótese',
  usa_medicamento: 'Usa Medicamento',
  medicamentos_quais: 'Quais Medicamentos',
  medicamento_efeitos_conduta: 'Efeitos na Conduta',
  medicamento_efeitos_concentracao: 'Efeitos na Concentração',
  cuidados_instituicao: 'Cuidados na Instituição',
  cuidados_quais: 'Quais Cuidados',
  alergias: 'Possui Alergias',
  alergias_quais: 'Quais Alergias',
  faz_acompanhamento: 'Faz Acompanhamento',
  acompanhamento_quais: 'Quais Acompanhamentos',
  acompanhamento_profissional: 'Profissional do Acompanhamento',
  acompanhamento_especificidade: 'Especificidade do Acompanhamento',
  acompanhamento_local: 'Local do Acompanhamento',
  acompanhamento_inicio: 'Início do Acompanhamento',
  acompanhamento_termino: 'Término do Acompanhamento',
  acompanhamento_contato: 'Contato do Profissional',
  expectativas_desenvolvimento: 'Expectativas de Desenvolvimento',
  nivel_participacao: 'Nível de Participação Familiar',
  envolvimento_projetos: 'Envolvimento em Projetos',
  participa_reunioes: 'Participa de Reuniões',
  participa_comemorações: 'Participa de Comemorações',
  faz_visitas: 'Faz Visitas à Escola',
  consciencia_direitos: 'Consciência dos Direitos',
  exige_garantia: 'Exige Garantia dos Direitos',
  interesse_artistico: 'Interesse Artístico',
  interesse_artistico_qual: 'Qual Interesse Artístico',
  sair_sozinho: 'Sai Sozinho',
  atividade_fisica: 'Pratica Atividade Física',
  atividade_fisica_qual: 'Qual Atividade Física',
  maior_desejo: 'Maior Desejo',
  objetivos_educacionais: 'Objetivos Educacionais',
  dificuldades_facilidades: 'Dificuldades e Facilidades',
  recursos_apoio: 'Recursos de Apoio Necessários',
  sugestao_auxiliar: 'Sugestões para Auxiliar'
};

// ===========================
// MAPEAMENTOS DE RÓTULOS PEI
// ===========================

export const PEI_FIELD_LABELS: Record<string, string> = {
  // Módulo 7
  identificacao_diagnostico: 'Identificação e Diagnóstico',
  necessidades_especiais: 'Necessidades Especiais',
  recursos_acessibilidade: 'Recursos de Acessibilidade',
  
  // Módulo 8
  objetivos_gerais: 'Objetivos Gerais',
  objetivos_especificos: 'Objetivos Específicos',
  metas_curto_prazo: 'Metas de Curto Prazo',
  metas_longo_prazo: 'Metas de Longo Prazo',
  
  // Módulo 9
  recursos_pedagogicos: 'Recursos Pedagógicos',
  adaptacoes_curriculares: 'Adaptações Curriculares',
  metodologias_diferenciadas: 'Metodologias Diferenciadas',
  
  // Módulo 10
  criterios_avaliacao: 'Critérios de Avaliação',
  instrumentos_avaliacao: 'Instrumentos de Avaliação',
  periodicidade_avaliacao: 'Periodicidade de Avaliação',
  
  // Módulo 11
  plano_transicao: 'Plano de Transição',
  preparacao_vida_adulta: 'Preparação para Vida Adulta',
  orientacao_profissional: 'Orientação Profissional'
};

// ===========================
// MAPEAMENTOS DE RÓTULOS PEA
// ===========================

export const PEA_FIELD_LABELS: Record<string, string> = {
  objetivo_geral: 'Objetivo Geral',
  objetivos_especificos: 'Objetivos Específicos',
  conteudos_programaticos: 'Conteúdos Programáticos',
  metodologia: 'Metodologia',
  avaliacao: 'Avaliação',
  bibliografia_basica: 'Bibliografia Básica',
  bibliografia_complementar: 'Bibliografia Complementar',
  periodicidade_avaliacao: 'Periodicidade de Avaliação'
};

// ===========================
// MAPEAMENTOS DE RÓTULOS RAI
// ===========================

export const RAI_FIELD_LABELS: Record<string, string> = {
  // Níveis de Satisfação
  nivel_satisfacao_disciplina: 'Nível de Satisfação com a Disciplina',
  nivel_satisfacao_metodologia: 'Nível de Satisfação com a Metodologia',
  nivel_satisfacao_aprendizagem: 'Nível de Satisfação com a Aprendizagem',
  
  // Relatos
  relato_aprendizagem: 'Relato sobre a Aprendizagem',
  relato_dificuldades: 'Relato sobre Dificuldades',
  
  // Habilidades Cognitivas
  atencao_concentracao: 'Atenção e Concentração',
  memoria: 'Memória',
  raciocinio_logico: 'Raciocínio Lógico',
  resolucao_problemas: 'Resolução de Problemas',
  criatividade: 'Criatividade',
  
  // Habilidades Socioemocionais
  autonomia: 'Autonomia',
  relacionamento_interpessoal: 'Relacionamento Interpessoal',
  trabalho_equipe: 'Trabalho em Equipe',
  autoestima: 'Autoestima',
  
  // Considerações Finais
  consideracoes_finais: 'Considerações Finais',
  recomendacoes: 'Recomendações'
};
