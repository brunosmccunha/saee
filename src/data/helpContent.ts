export interface HelpTopic {
  id: string;
  title: string;
  category: string;
  description: string;
  steps: string[];
  tips?: string[];
  relatedTopics?: string[];
  keywords: string[];
}

export const helpCategories = [
  { id: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
  { id: 'paee-pei', label: 'PAEE/PEI/PEA/RAI', icon: 'FileText' },
  { id: 'usuarios', label: 'Gestão de Usuários', icon: 'Users' },
  { id: 'permissoes', label: 'Grupos e Permissões', icon: 'ShieldCheck' },
  { id: 'cursos', label: 'Cursos e Disciplinas', icon: 'BookOpen' },
  { id: 'relatorios', label: 'Relatórios', icon: 'BarChart' },
  { id: 'configuracoes', label: 'Configurações', icon: 'Settings' }
];

export const helpTopics: HelpTopic[] = [
  // ============= DASHBOARD =============
  {
    id: 'dashboard-overview',
    title: 'Visão Geral do Dashboard',
    category: 'dashboard',
    description: 'O Dashboard é a página inicial do sistema e apresenta um resumo das principais informações e métricas.',
    steps: [
      'Acesse o menu "Dashboard" no sidebar',
      'Visualize os cards com estatísticas de usuários, cursos, PEIs e demandas',
      'Confira a seção de atividades recentes',
      'Verifique alertas de prazos próximos ao vencimento'
    ],
    tips: [
      'Os números nos cards são clicáveis e levam para a página específica',
      'Alertas em vermelho indicam prazos vencidos',
      'Alertas em amarelo indicam prazos próximos (menos de 7 dias)'
    ],
    keywords: ['dashboard', 'visão geral', 'estatísticas', 'métricas']
  },

  // ============= PAEE/PEI/PEA/RAI =============
  {
    id: 'paee-create',
    title: 'Como Criar um PAEE',
    category: 'paee-pei',
    description: 'O PAEE (Plano de Atendimento Educacional Especializado) é o documento inicial para estudantes que necessitam de apoio especializado.',
    steps: [
      'Acesse o menu "PAEE/PEI" no sidebar',
      'Clique no botão "Adicionar PAEE"',
      'Selecione o estudante (deve ser do tipo "Estudante" e ter vínculo ativo)',
      'Escolha o curso e semestre',
      'Preencha os 6 módulos do PAEE:',
      '  • Módulo 1: Identificação do Estudante',
      '  • Módulo 2: Contexto Familiar',
      '  • Módulo 3: Histórico Escolar',
      '  • Módulo 4: Desenvolvimento',
      '  • Módulo 5: Necessidades Específicas',
      '  • Módulo 6: Plano de Ação',
      'Marque como concluído após preencher todos os campos obrigatórios',
      'Anexe documentos se necessário (laudo médico, relatórios, etc.)'
    ],
    tips: [
      'Os módulos são sequenciais - complete um antes de passar ao próximo',
      'Você pode salvar rascunhos e continuar depois',
      'Apenas Coordenadores e CLAI podem criar PAEEs',
      'Um estudante pode ter apenas 1 PAEE ativo por curso/semestre'
    ],
    relatedTopics: ['pei-create', 'paee-modules'],
    keywords: ['paee', 'criar', 'estudante', 'atendimento especializado']
  },

  {
    id: 'pei-create',
    title: 'Como Criar um PEI',
    category: 'paee-pei',
    description: 'O PEI (Plano Educacional Individualizado) é criado após o PAEE e define estratégias específicas para cada disciplina.',
    steps: [
      'Acesse o PAEE do estudante',
      'Clique em "Ver PEIs" no card do PAEE',
      'Clique em "Criar PEI"',
      'Selecione o coordenador responsável',
      'Escolha a periodicidade de avaliação (mensal, bimestral, trimestral, semestral, anual)',
      'Adicione as disciplinas que o estudante cursa',
      'Para cada disciplina, preencha os módulos do PEI:',
      '  • Módulo 7: Objetivos Educacionais',
      '  • Módulo 8: Estratégias Pedagógicas',
      '  • Módulo 9: Recursos Necessários',
      '  • Módulo 10: Avaliação',
      '  • Módulo 11: Observações',
      'Salve e compartilhe com os docentes'
    ],
    tips: [
      'Um PAEE pode ter múltiplos PEIs (um por ano/semestre)',
      'O coordenador deve estar no perfil "Coordenadores de Cursos"',
      'As disciplinas disponíveis são as do curso do estudante',
      'A periodicidade do PEI não pode ser maior que 1 ano'
    ],
    relatedTopics: ['pea-create', 'rai-create'],
    keywords: ['pei', 'criar', 'plano individualizado', 'disciplinas']
  },

  {
    id: 'pea-create',
    title: 'Como Criar um PEA',
    category: 'paee-pei',
    description: 'O PEA (Plano de Ensino Adaptado) é criado pelo docente para adaptar o conteúdo da disciplina às necessidades do estudante.',
    steps: [
      'Acesse o PEI do estudante',
      'Localize a disciplina que você leciona',
      'Clique em "Criar PEA"',
      'ATENÇÃO: A disciplina precisa ter pelo menos 1 docente ativo cadastrado',
      'Preencha o Módulo 1 do PEA com:',
      '  • Objetivos de aprendizagem adaptados',
      '  • Metodologias e recursos',
      '  • Critérios de avaliação adaptados',
      '  • Cronograma de atividades',
      'Defina a periodicidade de avaliação (deve ser ≤ periodicidade do PEI)',
      'Salve e marque como concluído',
      'O sistema registrará automaticamente que você é o docente responsável'
    ],
    tips: [
      'Apenas docentes da disciplina podem criar PEAs',
      'Se houver substituição de docente, o novo docente pode editar o PEA existente',
      'O histórico de edições é mantido - todos os docentes que contribuíram ficam registrados',
      'Periodicidade do PEA não pode ser maior que a do PEI'
    ],
    relatedTopics: ['rai-create', 'pei-create'],
    keywords: ['pea', 'criar', 'docente', 'ensino adaptado']
  },

  {
    id: 'rai-create',
    title: 'Como Criar um RAI',
    category: 'paee-pei',
    description: 'O RAI (Relatório de Acompanhamento Individual) é criado periodicamente pelo docente para avaliar o progresso do estudante.',
    steps: [
      'Acesse o PEA da disciplina',
      'Clique em "Criar RAI"',
      'Preencha o Módulo 1 do RAI com:',
      '  • Avaliação do desempenho',
      '  • Participação e frequência',
      '  • Dificuldades encontradas',
      '  • Progressos observados',
      '  • Necessidade de ajustes no PEA',
      'Defina a periodicidade de avaliação (deve ser ≤ periodicidade do PEI)',
      'Anexe evidências se necessário (fotos de atividades, trabalhos, etc.)',
      'Salve e compartilhe com o coordenador'
    ],
    tips: [
      'RAIs devem ser criados conforme a periodicidade definida',
      'O sistema gera alertas de prazos próximos ao vencimento',
      'Múltiplos docentes podem contribuir com o mesmo RAI se houver substituição',
      'Coordenadores recebem notificações de RAIs atrasados'
    ],
    relatedTopics: ['pea-create', 'demandas'],
    keywords: ['rai', 'criar', 'relatório', 'acompanhamento']
  },

  // ============= USUÁRIOS =============
  {
    id: 'user-create',
    title: 'Como Adicionar um Usuário',
    category: 'usuarios',
    description: 'Cadastre novos usuários no sistema (estudantes, docentes, técnicos administrativos, responsáveis).',
    steps: [
      'Acesse o menu "Usuários" no sidebar',
      'Clique no botão "Adicionar Usuário"',
      'Preencha os dados obrigatórios:',
      '  • Nome completo',
      '  • CPF (apenas números)',
      '  • Email institucional',
      '  • Tipo de usuário',
      '  • Matrícula/Identificador',
      'Se for estudante menor de idade, vincule o responsável',
      'Defina uma senha temporária (usuário poderá alterar no primeiro acesso)',
      'Atribua perfis de permissão conforme necessário',
      'Clique em "Salvar"'
    ],
    tips: [
      'CPF e Email devem ser únicos no sistema',
      'Estudantes podem ter múltiplos responsáveis',
      'Docentes e TAEs podem lecionar em múltiplas disciplinas',
      'Use o tipo "Colaborador externo" para profissionais de outras instituições'
    ],
    relatedTopics: ['user-bonds', 'permission-groups'],
    keywords: ['usuário', 'adicionar', 'cadastrar', 'criar']
  },

  {
    id: 'user-bonds',
    title: 'Gerenciar Vínculos de Usuários',
    category: 'usuarios',
    description: 'Usuários podem ter múltiplos vínculos (ex: docente em dois campi diferentes).',
    steps: [
      'Acesse a lista de usuários',
      'Clique no botão "Editar" do usuário',
      'Na aba "Vínculos", clique em "Adicionar Vínculo"',
      'Preencha:',
      '  • Tipo do vínculo (Docente, TAE, Estudante, etc.)',
      '  • Identificador (matrícula, SIAPE, etc.)',
      '  • Campus/Unidade',
      '  • Data de início',
      'Marque o vínculo como "Ativo" ou "Inativo"',
      'Apenas 1 vínculo pode estar ativo por vez',
      'Vínculos em uso (com PEIs, PEAs, etc.) não podem ser excluídos'
    ],
    tips: [
      'Vínculos inativos ficam no histórico',
      'Ao desativar um vínculo, PAEEs e PEIs relacionados ficam arquivados',
      'Útil para docentes que mudam de campus ou estudantes transferidos'
    ],
    relatedTopics: ['user-create'],
    keywords: ['vínculo', 'múltiplos', 'ativo', 'inativo']
  },

  // ============= PERMISSÕES =============
  {
    id: 'permission-groups',
    title: 'Grupos de Permissão',
    category: 'permissoes',
    description: 'Organize usuários em grupos (campus, departamentos) e controle o acesso por perfis.',
    steps: [
      'Acesse "Grupos de Permissão" no sidebar',
      'Clique em "Criar Grupo"',
      'Nomeie o grupo (ex: "Campus Porto Alegre", "Núcleo de Apoio")',
      'Automaticamente são criados 5 perfis padrão:',
      '  • Administradores (acesso total no grupo)',
      '  • CLAI (gestão de PAEEs)',
      '  • Coordenadores de Cursos',
      '  • Estudantes',
      '  • Professores',
      'Adicione usuários aos perfis conforme necessário',
      'Personalize permissões de cada perfil'
    ],
    tips: [
      'Administradores herdam automaticamente permissões de CLAI e Coordenadores',
      'Perfis padrão não podem ser excluídos',
      'Você pode criar perfis customizados além dos 5 padrão',
      'Existe um grupo especial "Administração Geral" com acesso global'
    ],
    relatedTopics: ['permission-profiles'],
    keywords: ['grupo', 'permissão', 'acesso', 'perfil']
  },

  {
    id: 'permission-profiles',
    title: 'Configurar Perfis de Permissão',
    category: 'permissoes',
    description: 'Defina quais funcionalidades cada perfil pode acessar.',
    steps: [
      'Acesse o grupo desejado',
      'Clique no perfil que deseja editar',
      'Na aba "Permissões", marque/desmarque:',
      '  • Menu Dashboard',
      '  • Menu PEI/PAEE (visualizar, criar, editar, excluir)',
      '  • Menu Usuários (visualizar, criar, editar, excluir)',
      '  • Menu Grupos de Permissão',
      '  • Menu Cursos',
      '  • Menu Módulos de PEI',
      '  • Menu Relatórios',
      '  • Menu Demandas',
      '  • Menu Configurações',
      'Clique em "Salvar Permissões"'
    ],
    tips: [
      'Remover acesso ao menu oculta a opção do sidebar',
      'Usuários podem estar em múltiplos perfis (as permissões se somam)',
      'Administradores de grupo não precisam de permissões adicionais'
    ],
    relatedTopics: ['permission-groups'],
    keywords: ['perfil', 'permissão', 'acesso', 'menu']
  },

  // ============= CURSOS =============
  {
    id: 'course-create',
    title: 'Como Cadastrar um Curso',
    category: 'cursos',
    description: 'Cadastre cursos com sua estrutura de anos, semestres e disciplinas.',
    steps: [
      'Acesse "Cursos" no sidebar',
      'Clique em "Adicionar Curso"',
      'Preencha:',
      '  • Nome do curso',
      '  • Código',
      '  • Nível (Técnico, Graduação, Pós-Graduação)',
      '  • Modalidade (Presencial, EAD, Híbrido)',
      '  • Turno (Matutino, Vespertino, Noturno, Integral)',
      '  • Grupo de permissão (campus)',
      '  • Coordenador (deve ser docente no grupo)',
      'Após salvar, adicione a estrutura:',
      '  • Anos (1º Ano, 2º Ano, etc.)',
      '  • Semestres dentro de cada ano',
      '  • Disciplinas em cada semestre',
      'Para cada disciplina, adicione docentes (titulares e/ou substitutos)'
    ],
    tips: [
      'Cursos sem disciplinas podem ser desativados mas não excluídos',
      'Coordenador precisa estar no perfil "Coordenadores de Cursos"',
      'Disciplinas sem docentes ativos impedem criação de PEAs/RAIs',
      'Use a visualização em árvore para ver toda a hierarquia'
    ],
    relatedTopics: ['discipline-teachers'],
    keywords: ['curso', 'cadastrar', 'criar', 'estrutura']
  },

  {
    id: 'discipline-teachers',
    title: 'Gerenciar Docentes de Disciplinas',
    category: 'cursos',
    description: 'Adicione, edite ou remova docentes (titulares e substitutos) de disciplinas.',
    steps: [
      'Acesse o curso desejado',
      'Navegue até a disciplina',
      'Clique em "Gerenciar Docentes"',
      'Clique em "Adicionar Docente"',
      'Selecione o usuário (deve ser do tipo Docente ou TAE)',
      'Escolha o tipo: Titular ou Substituto',
      'Defina se está ativo ou inativo',
      'Para remover, clique no ícone de lixeira (apenas se não houver PEAs/RAIs vinculados)'
    ],
    tips: [
      'Disciplinas DEVEM ter pelo menos 1 docente ativo',
      'Docentes inativos ficam no histórico',
      'Se houver substituição, desative o antigo e adicione o novo',
      'O sistema rastreia quais docentes editaram cada PEA/RAI'
    ],
    relatedTopics: ['course-create', 'pea-create'],
    keywords: ['docente', 'disciplina', 'professor', 'titular', 'substituto']
  },

  // ============= RELATÓRIOS =============
  {
    id: 'reports-overview',
    title: 'Gerar Relatórios',
    category: 'relatorios',
    description: 'Extraia relatórios gerenciais e operacionais do sistema.',
    steps: [
      'Acesse "Relatórios" no sidebar',
      'Escolha o tipo de relatório:',
      '  • Estatísticas gerais (visão consolidada)',
      '  • Relatório por curso',
      '  • Relatório de docentes',
      '  • Relatório completo de estudante (PAEE + PEIs + PEAs + RAIs)',
      'Selecione os filtros:',
      '  • Período (data inicial e final)',
      '  • Grupo de permissão',
      '  • Curso',
      '  • Status (Em andamento, Concluído, Atrasado)',
      'Clique em "Gerar Relatório"',
      'Exporte em PDF ou visualize na tela'
    ],
    tips: [
      'Relatórios respeitam as permissões do usuário',
      'Use o relatório completo para documentação oficial',
      'PDFs podem ser compartilhados com famílias e profissionais externos'
    ],
    relatedTopics: ['dashboard-overview'],
    keywords: ['relatório', 'exportar', 'pdf', 'estatísticas']
  },

  // ============= CONFIGURAÇÕES =============
  {
    id: 'settings-profile',
    title: 'Alterar Dados do Perfil',
    category: 'configuracoes',
    description: 'Atualize suas informações pessoais e preferências.',
    steps: [
      'Clique no seu nome no canto superior direito',
      'Selecione "Perfil" ou acesse "Configurações" > "Perfil"',
      'Atualize:',
      '  • Nome',
      '  • Email',
      '  • Telefone',
      '  • Foto de perfil',
      'Clique em "Salvar Alterações"'
    ],
    tips: [
      'Alteração de email requer confirmação',
      'Foto de perfil aparece no cabeçalho'
    ],
    relatedTopics: ['settings-password'],
    keywords: ['perfil', 'dados pessoais', 'editar']
  },

  {
    id: 'settings-password',
    title: 'Alterar Senha',
    category: 'configuracoes',
    description: 'Troque sua senha de acesso ao sistema.',
    steps: [
      'Acesse "Configurações" > "Conta"',
      'Na seção "Segurança", clique em "Alterar Senha"',
      'Digite a senha atual',
      'Digite a nova senha (mínimo 8 caracteres, incluindo maiúsculas, minúsculas, números e caracteres especiais)',
      'Confirme a nova senha',
      'Clique em "Atualizar Senha"'
    ],
    tips: [
      'Use senhas fortes e únicas',
      'Troque sua senha regularmente',
      'Não compartilhe sua senha com outros usuários'
    ],
    relatedTopics: ['settings-profile'],
    keywords: ['senha', 'alterar', 'segurança']
  }
];

export const glossary = [
  {
    term: 'PAEE',
    definition: 'Plano de Atendimento Educacional Especializado - Documento inicial que identifica as necessidades do estudante e define o atendimento especializado.'
  },
  {
    term: 'PEI',
    definition: 'Plano Educacional Individualizado - Documento que estabelece objetivos, estratégias e recursos para o estudante em todas as suas disciplinas.'
  },
  {
    term: 'PEA',
    definition: 'Plano de Ensino Adaptado - Documento criado pelo docente que adapta o plano de ensino da disciplina às necessidades específicas do estudante.'
  },
  {
    term: 'RAI',
    definition: 'Relatório de Acompanhamento Individual - Documento periódico que avalia o progresso do estudante e a efetividade das adaptações realizadas.'
  },
  {
    term: 'CLAI',
    definition: 'Coordenação de Libras e Acessibilidade e Inclusão - Equipe responsável pela gestão dos PAEEs e apoio aos estudantes.'
  },
  {
    term: 'RLS',
    definition: 'Row Level Security (Segurança em Nível de Linha) - Sistema de permissões que controla quem pode ver e editar cada registro no banco de dados.'
  },
  {
    term: 'Vínculo Ativo',
    definition: 'Relação atual do usuário com a instituição. Um usuário pode ter apenas 1 vínculo ativo por vez (ex: docente em um campus específico).'
  },
  {
    term: 'Periodicidade',
    definition: 'Frequência de avaliação/acompanhamento definida no PEI (mensal, bimestral, trimestral, semestral ou anual). PEAs e RAIs devem ter periodicidade igual ou menor.'
  },
  {
    term: 'Docente Titular',
    definition: 'Professor responsável principal por uma disciplina.'
  },
  {
    term: 'Docente Substituto',
    definition: 'Professor que assume temporariamente uma disciplina (ex: em caso de licença ou afastamento do titular).'
  }
];
