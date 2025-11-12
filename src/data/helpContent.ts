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
  { id: "dashboard", label: "Dashboard", icon: "LayoutDashboard" },
  { id: "paee-pei", label: "PAEE/PEI/PEA/RAI", icon: "FileText" },
  { id: "usuarios", label: "Gestão de Usuários", icon: "Users" },
  { id: "permissoes", label: "Grupos e Permissões", icon: "ShieldCheck" },
  { id: "cursos", label: "Cursos e Disciplinas", icon: "BookOpen" },
  { id: "relatorios", label: "Relatórios", icon: "BarChart" },
  { id: "configuracoes", label: "Configurações", icon: "Settings" },
];

export const helpTopics: HelpTopic[] = [
  // ============= DASHBOARD =============
  {
    id: "dashboard-overview",
    title: "Visão Geral do Dashboard",
    category: "dashboard",
    description:
      "O Dashboard é a página inicial do sistema e apresenta um resumo das principais informações e métricas.",
    steps: [
      'Acesse o menu "Dashboard" no sidebar',
      "Visualize os cards com estatísticas de usuários, cursos, PEIs e demandas",
      "Confira a seção de atividades recentes",
      "Verifique alertas de prazos próximos ao vencimento",
    ],
    tips: [
      "Os números nos cards são clicáveis e levam para a página específica",
      "Alertas em vermelho indicam prazos vencidos",
      "Alertas em amarelo indicam prazos próximos (menos de 7 dias)",
    ],
    keywords: ["dashboard", "visão geral", "estatísticas", "métricas"],
  },

  // ============= PAEE/PEI/PEA/RAI =============
  {
    id: 'paee-create',
    title: 'Como criar um PAEE',
    category: 'paee-pei',
    description: 'Processo completo de criação e autorização de um registro PAEE',
    steps: [
      'Acesse o menu "PAEE/PEI" > "Gerenciar PAEEs"',
      'Clique em "Novo PAEE"',
      'Preencha os dados básicos do estudante (nome, matrícula)',
      'Selecione o curso, turno, semestre e ano letivo',
      'Clique em "Salvar" para criar o PAEE com status "Pendente"',
      'Preencha os 6 módulos obrigatórios do PAEE',
      'Após preencher todos os módulos, solicite autorização',
      'O PAEE será enviado para análise do responsável ou do próprio estudante se for maior de idade',
      'Após autorização, o PAEE ficará disponível para criação de PEIs'
    ],
    tips: [
      'PAEE só pode ser autorizado após todos os 6 módulos estarem preenchidos',
      'Apenas CLAI e administradores podem criar PAEEs',
      'Se o estudante for menor de idade, o responsável receberá notificação para autorizar',
      'Se o estudante for maior de idade, ele mesmo autoriza o PAEE',
      'PAEEs autorizados não podem ser editados - apenas visualizados',
      'Se um estudante menor se tornar maior de idade após autorização, será necessária nova autorização'
    ],
    relatedTopics: ['paee-modules', 'paee-authorize', 'pei-create', 'consolidated-view'],
    keywords: ['criar paee', 'novo estudante', 'cadastro', 'autorização', 'módulos']
  },
  {
    id: 'pei-create',
    title: 'Como criar um PEI',
    category: 'paee-pei',
    description: 'Passos para criar um Plano Educacional Individualizado com periodicidade de avaliação',
    steps: [
      'Acesse "PAEE/PEI" > "Gerenciar PAEEs"',
      'Localize o PAEE do estudante (deve estar autorizado)',
      'Clique em "Criar PEI"',
      'Defina o coordenador do PEI (geralmente coordenador do curso)',
      'Selecione o curso, período/ano e turno',
      'IMPORTANTE: Defina a periodicidade de avaliação do PEI (mensal, bimestral, trimestral, semestral ou anual)',
      'Defina quantos dias de antecedência para alertas de prazo (padrão: 7 dias)',
      'O sistema calculará automaticamente a "próxima avaliação" baseado na periodicidade',
      'Preencha os 5 módulos principais do PEI (Módulos 7-11)',
      'Adicione disciplinas ao PEI para criar PEAs',
      'Salve o PEI'
    ],
    tips: [
      'O PAEE DEVE estar autorizado antes de criar um PEI',
      'A periodicidade do PEI define o prazo máximo para conclusão dos PEAs e RAIs',
      'Exemplo: PEI semestral (6 meses) → PEAs podem ser bimestrais, trimestrais ou semestrais',
      'Se você definir periodicidade no PEI, ele aparecerá na página "Demandas" com alerta de prazo',
      'Cada PEI deve ter um coordenador responsável pelo acompanhamento',
      'As disciplinas podem ser adicionadas durante ou após a criação do PEI',
      'Para cada disciplina adicionada, um PEA será criado automaticamente'
    ],
    relatedTopics: ['pei-modules', 'pea-create', 'deadline-alerts', 'consolidated-view'],
    keywords: ['criar pei', 'plano educacional', 'coordenador', 'periodicidade', 'prazos', 'demandas']
  },
  {
    id: 'pea-create',
    title: 'Como criar um PEA',
    category: 'paee-pei',
    description: 'Criação de Plano de Ensino-Aprendizagem com definição de prazos',
    steps: [
      'Acesse o PEI correspondente',
      'Vá para a aba "Disciplinas e PEAs"',
      'Clique em "Adicionar Disciplina"',
      'Selecione a disciplina do curso',
      'Atribua um ou mais professores à disciplina',
      'Um PEA será criado automaticamente para cada professor',
      'O professor receberá notificação de novo PEA atribuído',
      'O professor deve acessar o PEA e preencher o módulo único',
      'OPCIONAL: Definir periodicidade de avaliação do PEA (deve ser ≤ periodicidade do PEI)',
      'Se definir periodicidade, o sistema calcula automaticamente o prazo de conclusão',
      'PEAs com prazo definido aparecerão na página "Demandas"',
      'Ao concluir o PEA, um RAI é criado automaticamente'
    ],
    tips: [
      'PEAs são criados automaticamente ao adicionar disciplinas ao PEI',
      'A periodicidade do PEA deve ser menor ou igual à periodicidade do PEI',
      'Exemplo: Se PEI é semestral (6 meses), PEA pode ser mensal, bimestral, trimestral ou semestral',
      'Se NÃO definir periodicidade no PEA, ele NÃO aparecerá na página "Demandas"',
      'Professores podem comentar e colaborar no PEA através da seção de comentários',
      'Cada disciplina pode ter múltiplos professores, gerando múltiplos PEAs',
      'PEAs concluídos geram RAIs automaticamente com a mesma periodicidade'
    ],
    relatedTopics: ['pei-create', 'rai-create', 'deadline-alerts', 'consolidated-view'],
    keywords: ['criar pea', 'adicionar disciplina', 'professor', 'periodicidade', 'prazos']
  },
  {
    id: 'rai-create',
    title: 'Como criar um RAI',
    category: 'paee-pei',
    description: 'Processo automático de criação de Relatório de Avaliação Individual',
    steps: [
      'Acesse o PEA correspondente através da lista de PEAs',
      'Preencha completamente o módulo do PEA',
      'Marque o status do PEA como "Concluído"',
      'O sistema criará automaticamente um RAI vinculado ao PEA',
      'O RAI herdará a periodicidade do PEA (se houver)',
      'Se o PEA tinha periodicidade definida, o RAI terá prazo de conclusão calculado automaticamente',
      'Acesse o RAI criado para preencher o módulo de avaliação',
      'Preencha as seções de satisfação, progresso, habilidades cognitivas e socioemocionais',
      'Salve o RAI para registrar a avaliação'
    ],
    tips: [
      'RAIs são SEMPRE criados automaticamente quando um PEA é marcado como "Concluído"',
      'O RAI herda EXATAMENTE a periodicidade do PEA (sem alterações)',
      'Se o PEA não tinha periodicidade, o RAI também não terá (e não aparecerá em "Demandas")',
      'RAIs servem para documentar o progresso do estudante ao longo do tempo',
      'É possível criar múltiplos RAIs para um mesmo PEA ao longo do período letivo',
      'RAIs com prazo definido aparecerão na página "Demandas" para acompanhamento',
      'O professor pode adicionar comentários e anexos ao RAI',
      'Coordenadores e outros professores podem visualizar e comentar nos RAIs'
    ],
    relatedTopics: ['pea-create', 'deadline-alerts', 'reports', 'consolidated-view'],
    keywords: ['criar rai', 'relatório', 'avaliação', 'periodicidade', 'automático']
  },
  {
    id: 'deadline-alerts',
    title: 'Sistema de Alertas de Prazos (Demandas)',
    category: 'paee-pei',
    description: 'Como funcionam os alertas automáticos de vencimento de PEIs, PEAs e RAIs',
    steps: [
      'Acesse o menu "Demandas" para ver todos os alertas de prazo',
      'Os alertas são gerados automaticamente quando você define periodicidade em PEIs, PEAs ou RAIs',
      'Para um documento aparecer em "Demandas", ele DEVE ter periodicidade definida',
      'O sistema calcula automaticamente a data de "próxima avaliação" ou "prazo de conclusão"',
      'Alertas são criados com base nos "dias de aviso antecipado" (padrão: 7 dias)',
      'Filtre alertas por tipo (PEI, PEA, RAI), status ou prazo',
      'Alertas ficam em cores diferentes conforme a proximidade do vencimento',
      'Clique em um alerta para ir direto ao documento e preenchê-lo',
      'Após concluir ou atualizar o documento, o alerta é removido ou recalculado'
    ],
    tips: [
      'Documentos SEM periodicidade definida NÃO aparecerão na página "Demandas"',
      'Exemplo: Se você criar um PEA sem definir periodicidade, ele não gerará alerta',
      'Alertas vermelhos indicam prazos vencidos ou próximos de vencer',
      'Alertas amarelos indicam prazos com tempo razoável',
      'Coordenadores veem alertas de TODOS os documentos do curso',
      'Professores veem apenas alertas de suas próprias disciplinas (PEAs e RAIs)',
      'CLAIs e Administradores veem todos os alertas do sistema',
      'Você pode definir quantos dias de antecedência quer ser alertado (campo "dias de aviso")',
      'O sistema envia notificações quando novos alertas são gerados'
    ],
    relatedTopics: ['pei-create', 'pea-create', 'rai-create', 'reports'],
    keywords: ['alertas', 'prazos', 'demandas', 'vencimento', 'periodicidade', 'notificações']
  },

  // ============= USUÁRIOS =============
  {
    id: "user-create",
    title: "Como Adicionar um Usuário",
    category: "usuarios",
    description: "Cadastre novos usuários no sistema (estudantes, docentes, técnicos administrativos, responsáveis).",
    steps: [
      'Acesse o menu "Usuários" no sidebar',
      'Clique no botão "Adicionar Usuário"',
      "Preencha os dados obrigatórios:",
      "  • Nome completo",
      "  • CPF (apenas números)",
      "  • Email institucional",
      "  • Tipo de usuário",
      "  • Matrícula/Identificador",
      "Se for estudante menor de idade, vincule o responsável",
      "Defina uma senha temporária (usuário poderá alterar no primeiro acesso)",
      "Atribua perfis de permissão conforme necessário",
      'Clique em "Salvar"',
    ],
    tips: [
      "CPF e Email devem ser únicos no sistema",
      "Estudantes podem ter múltiplos responsáveis",
      "Docentes e TAEs podem lecionar em múltiplas disciplinas",
      'Use o tipo "Colaborador externo" para profissionais de outras instituições',
    ],
    relatedTopics: ["user-bonds", "permission-groups"],
    keywords: ["usuário", "adicionar", "cadastrar", "criar"],
  },

  {
    id: "user-bonds",
    title: "Gerenciar Vínculos de Usuários",
    category: "usuarios",
    description: "Usuários podem ter múltiplos vínculos (ex: docente em dois campi diferentes).",
    steps: [
      "Acesse a lista de usuários",
      'Clique no botão "Editar" do usuário',
      'Na aba "Vínculos", clique em "Adicionar Vínculo"',
      "Preencha:",
      "  • Tipo do vínculo (Docente, TAE, Estudante, etc.)",
      "  • Identificador (matrícula, SIAPE, etc.)",
      "  • Campus/Unidade",
      "  • Data de início",
      'Marque o vínculo como "Ativo" ou "Inativo"',
      "Apenas 1 vínculo pode estar ativo por vez",
      "Vínculos em uso (com PEIs, PEAs, etc.) não podem ser excluídos",
    ],
    tips: [
      "Vínculos inativos ficam no histórico",
      "Ao desativar um vínculo, PAEEs e PEIs relacionados ficam arquivados",
      "Útil para docentes que mudam de campus ou estudantes transferidos",
    ],
    relatedTopics: ["user-create"],
    keywords: ["vínculo", "múltiplos", "ativo", "inativo"],
  },

  // ============= PERMISSÕES =============
  {
    id: "permission-groups",
    title: "Grupos de Permissão",
    category: "permissoes",
    description: "Organize usuários em grupos (campus, departamentos) e controle o acesso por perfis.",
    steps: [
      'Acesse "Grupos de Permissão" no sidebar',
      'Clique em "Criar Grupo"',
      'Nomeie o grupo (ex: "Campus Porto Alegre", "Núcleo de Apoio")',
      "Automaticamente são criados 5 perfis padrão:",
      "  • Administradores (acesso total no grupo)",
      "  • CLAI (gestão de PAEEs)",
      "  • Coordenadores de Cursos",
      "  • Estudantes",
      "  • Professores",
      "Adicione usuários aos perfis conforme necessário",
      "Personalize permissões de cada perfil",
    ],
    tips: [
      "Administradores herdam automaticamente permissões de CLAI e Coordenadores",
      "Perfis padrão não podem ser excluídos",
      "Você pode criar perfis customizados além dos 5 padrão",
      'Existe um grupo especial "Administração Geral" com acesso global',
    ],
    relatedTopics: ["permission-profiles"],
    keywords: ["grupo", "permissão", "acesso", "perfil"],
  },

  {
    id: "permission-profiles",
    title: "Configurar Perfis de Permissão",
    category: "permissoes",
    description: "Defina quais funcionalidades cada perfil pode acessar.",
    steps: [
      "Acesse o grupo desejado",
      "Clique no perfil que deseja editar",
      'Na aba "Permissões", marque/desmarque:',
      "  • Menu Dashboard",
      "  • Menu PEI/PAEE (visualizar, criar, editar, excluir)",
      "  • Menu Usuários (visualizar, criar, editar, excluir)",
      "  • Menu Grupos de Permissão",
      "  • Menu Cursos",
      "  • Menu Módulos de PEI",
      "  • Menu Relatórios",
      "  • Menu Demandas",
      "  • Menu Configurações",
      'Clique em "Salvar Permissões"',
    ],
    tips: [
      "Remover acesso ao menu oculta a opção do sidebar",
      "Usuários podem estar em múltiplos perfis (as permissões se somam)",
      "Administradores de grupo não precisam de permissões adicionais",
    ],
    relatedTopics: ["permission-groups"],
    keywords: ["perfil", "permissão", "acesso", "menu"],
  },

  // ============= CURSOS =============
  {
    id: "course-create",
    title: "Como Cadastrar um Curso",
    category: "cursos",
    description: "Cadastre cursos com sua estrutura de anos, semestres e disciplinas.",
    steps: [
      'Acesse "Cursos" no sidebar',
      'Clique em "Adicionar Curso"',
      "Preencha:",
      "  • Nome do curso",
      "  • Código",
      "  • Nível (Técnico, Graduação, Pós-Graduação)",
      "  • Modalidade (Presencial, EAD, Híbrido)",
      "  • Turno (Matutino, Vespertino, Noturno, Integral)",
      "  • Grupo de permissão (campus)",
      "  • Coordenador (deve ser docente no grupo)",
      "Após salvar, adicione a estrutura:",
      "  • Anos (1º Ano, 2º Ano, etc.)",
      "  • Semestres dentro de cada ano",
      "  • Disciplinas em cada semestre",
      "Para cada disciplina, adicione docentes (titulares e/ou substitutos)",
    ],
    tips: [
      "Cursos sem disciplinas podem ser desativados mas não excluídos",
      'Coordenador precisa estar no perfil "Coordenadores de Cursos"',
      "Disciplinas sem docentes ativos impedem criação de PEAs/RAIs",
      "Use a visualização em árvore para ver toda a hierarquia",
    ],
    relatedTopics: ["discipline-teachers"],
    keywords: ["curso", "cadastrar", "criar", "estrutura"],
  },

  {
    id: "discipline-teachers",
    title: "Gerenciar Docentes de Disciplinas",
    category: "cursos",
    description: "Adicione, edite ou remova docentes (titulares e substitutos) de disciplinas.",
    steps: [
      "Acesse o curso desejado",
      "Navegue até a disciplina",
      'Clique em "Gerenciar Docentes"',
      'Clique em "Adicionar Docente"',
      "Selecione o usuário (deve ser do tipo Docente ou TAE)",
      "Escolha o tipo: Titular ou Substituto",
      "Defina se está ativo ou inativo",
      "Para remover, clique no ícone de lixeira (apenas se não houver PEAs/RAIs vinculados)",
    ],
    tips: [
      "Disciplinas DEVEM ter pelo menos 1 docente ativo",
      "Docentes inativos ficam no histórico",
      "Se houver substituição, desative o antigo e adicione o novo",
      "O sistema rastreia quais docentes editaram cada PEA/RAI",
    ],
    relatedTopics: ["course-create", "pea-create"],
    keywords: ["docente", "disciplina", "professor", "titular", "substituto"],
  },

  // ============= RELATÓRIOS =============
  {
    id: 'reports',
    title: 'Gerando Relatórios',
    category: 'relatorios',
    description: 'Como gerar e exportar relatórios completos do sistema',
    steps: [
      'Acesse o menu "Relatórios"',
      'Escolha entre os tipos de relatório disponíveis: Estatísticas Gerais, Por Curso, Por Docente ou Completo por Estudante',
      'Selecione os filtros desejados (ano letivo, curso, período, status)',
      'Visualize a prévia do relatório na tela',
      'Clique em "Exportar PDF" para gerar o arquivo',
      'Para relatórios completos de estudante, use a página de "Visualização Consolidada"'
    ],
    tips: [
      'Relatórios podem ser filtrados por múltiplos critérios simultaneamente',
      'Exports em PDF incluem gráficos, tabelas e estatísticas formatadas',
      'Dados são atualizados em tempo real conforme você preenche documentos',
      'Relatórios por curso mostram estatísticas de todos os PEIs, PEAs e RAIs',
      'Relatórios por docente mostram todas as disciplinas e avaliações do professor',
      'Use a visualização consolidada para gerar PDF completo de um estudante específico'
    ],
    relatedTopics: ['dashboard', 'consolidated-view', 'pdf-export'],
    keywords: ['relatórios', 'exportar', 'pdf', 'estatísticas', 'gráficos']
  },

  // ============= CONFIGURAÇÕES =============
  {
    id: 'settings',
    title: 'Configurações do Sistema',
    category: 'configuracoes',
    description: 'Personalize o sistema conforme suas necessidades',
    steps: [
      'Acesse "Configurações" no menu',
      'Escolha entre as abas: Perfil, Conta, Aparência ou Notificações',
      'Faça as alterações desejadas',
      'Clique em "Salvar Alterações"'
    ],
    tips: [
      'Você pode alternar entre tema claro e escuro',
      'Configure quais notificações deseja receber',
      'Mantenha seus dados de contato atualizados'
    ],
    relatedTopics: ['profile'],
    keywords: ['configurações', 'tema', 'notificações', 'perfil']
  },
  {
    id: 'consolidated-view',
    title: 'Visualização Consolidada',
    category: 'paee-pei',
    description: 'Como visualizar e exportar documentos completos de estudantes (PAEE + PEI + PEAs + RAIs)',
    steps: [
      'Acesse "PAEE/PEI" > "Gerenciar PAEEs"',
      'Localize o PAEE do estudante desejado',
      'Clique no ícone de "olho" ou "Ver Detalhes" do PAEE',
      'Navegue pelas abas: PAEE, PEI, PEA ou RAI para ver documentos consolidados',
      'Use o índice lateral (sumário) para navegar rapidamente entre seções',
      'Clique em "Exportar PDF" para gerar documento completo',
      'Escolha quais documentos incluir no PDF (PAEE, PEI, PEAs, RAIs)',
      'Aguarde a geração do PDF e faça o download'
    ],
    tips: [
      'A visualização consolidada reúne TODOS os documentos do estudante em uma única tela',
      'Você pode navegar entre PAEE, PEI, PEAs individuais e RAIs sem sair da página',
      'O índice lateral facilita pular para seções específicas (ex: Módulo 3 do PAEE)',
      'PDFs gerados incluem formatação profissional, assinaturas e dados completos',
      'Documentos autorizados ficam em modo somente leitura (não podem ser editados)',
      'Coordenadores, professores e CLAIs têm acesso à visualização consolidada',
      'Use esta funcionalidade para reuniões, análises e arquivamento oficial',
      'O PDF exportado é ideal para impressão e compartilhamento oficial'
    ],
    relatedTopics: ['paee-create', 'pei-create', 'pdf-export', 'reports'],
    keywords: ['visualização consolidada', 'exportar pdf', 'documentos completos', 'índice', 'sumário']
  }
];

export const glossary = [
  {
    term: 'PAEE',
    definition: 'Público-Alvo da Educação Especial. Estudante que necessita de atendimento educacional especializado. O cadastro PAEE é o ponto de partida para todo o sistema, contendo dados pessoais, histórico e necessidades específicas do estudante em 6 módulos obrigatórios.'
  },
  {
    term: 'PEI',
    definition: 'Plano Educacional Individualizado. Documento que estabelece objetivos, estratégias pedagógicas e periodicidade de avaliação para o estudante PAEE. O PEI é composto por 5 módulos (Módulos 7-11) e define o prazo máximo para conclusão dos PEAs e RAIs através da periodicidade de avaliação.'
  },
  {
    term: 'PEA',
    definition: 'Plano de Ensino-Aprendizagem. Plano específico criado pelo professor para cada disciplina do PEI. Contém adaptações, metodologias e estratégias de ensino personalizadas. Pode ter periodicidade própria (menor ou igual à do PEI) e gera RAIs automaticamente ao ser concluído.'
  },
  {
    term: 'RAI',
    definition: 'Relatório de Avaliação Individual. Documento que registra o progresso, desenvolvimento e avaliação do estudante em cada disciplina. É criado AUTOMATICAMENTE quando um PEA é marcado como "Concluído" e herda a periodicidade do PEA. Serve para documentar a evolução do estudante ao longo do tempo.'
  },
  {
    term: 'CLAI',
    definition: 'Centro de Línguas e Acessibilidade e Inclusão. Setor responsável pelo atendimento educacional especializado, criação de PAEEs, solicitação de autorizações e acompanhamento dos estudantes PAEE.'
  },
  {
    term: 'RLS',
    definition: 'Row Level Security (Segurança em Nível de Linha). Sistema de segurança do banco de dados que controla o acesso aos dados baseado no perfil do usuário, garantindo que cada pessoa veja apenas os dados que tem permissão para acessar.'
  },
  {
    term: 'Periodicidade de Avaliação',
    definition: 'Intervalo de tempo definido para revisão e avaliação de documentos (PEI, PEA ou RAI). Pode ser mensal, bimestral, trimestral, semestral ou anual. Define quando o documento deve ser revisado/concluído. A periodicidade do PEI é sempre maior ou igual às periodicidades dos PEAs e RAIs.'
  },
  {
    term: 'Demandas',
    definition: 'Página do sistema que exibe alertas de prazos para PEIs, PEAs e RAIs. Documentos só aparecem em "Demandas" se tiverem periodicidade definida. Serve para acompanhamento e gestão de prazos pelo coordenador, professores e administradores.'
  },
  {
    term: 'Visualização Consolidada',
    definition: 'Funcionalidade que permite visualizar todos os documentos de um estudante (PAEE + PEI + PEAs + RAIs) em uma única interface integrada, com índice de navegação e opção de exportação em PDF completo.'
  },
  {
    term: 'Trigger (Gatilho)',
    definition: 'Função automática do banco de dados que é executada quando certos eventos ocorrem. Exemplos: criação automática de RAI ao concluir PEA, cálculo automático de prazos, geração de alertas de vencimento.'
  },
  {
    term: 'Hierarquia de Periodicidade',
    definition: 'Regra do sistema onde PEI ≥ PEA ≥ RAI em termos de prazo. Se o PEI é semestral (6 meses), o PEA pode ser mensal, bimestral, trimestral ou semestral, mas nunca anual. O RAI herda exatamente a periodicidade do PEA.'
  },
  {
    term: 'Módulos',
    definition: 'Seções estruturadas de documentos no sistema. PAEE possui 6 módulos obrigatórios, PEI possui 5 módulos (7-11), PEA possui 1 módulo único, e RAI possui 1 módulo de avaliação. Cada módulo agrupa informações relacionadas sobre o estudante.'
  },
  {
    term: 'Autorização de PAEE',
    definition: 'Processo onde o responsável legal (se estudante for menor) ou o próprio estudante (se maior de 18 anos) autoriza formalmente o PAEE após revisão de todos os módulos. Apenas PAEEs autorizados permitem criação de PEIs. Se um estudante menor se tornar maior de idade após autorização, nova autorização é necessária.'
  }
];