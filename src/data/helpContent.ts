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
    id: "paee-create",
    title: "Como Criar um PAEE",
    category: "paee-pei",
    description: "Aprenda a criar um PAEE (Plano de Atendimento Educacional Especializado) para um estudante.",
    steps: [
      'No menu lateral, clique em "PAEE/PEI"',
      'Clique no botão "Novo PAEE"',
      "Preencha os dados do estudante ou selecione um existente",
      'Defina o status inicial (geralmente "Em elaboração")',
      "O sistema solicitará autorização automaticamente:",
      "  • Se o estudante for maior de 18 anos, ele deve autorizar",
      "  • Se o estudante for menor de 18 anos, o responsável deve autorizar",
      "Salve o PAEE",
      "Você poderá adicionar PEIs após a autorização",
    ],
    tips: [
      "Certifique-se de que o estudante está cadastrado no sistema",
      'O PAEE é o documento "guarda-chuva" que contém todos os PEIs do estudante',
      "Um estudante pode ter apenas 1 PAEE ativo",
      "PAEEs não autorizados não podem ter PEIs criados",
    ],
    relatedTopics: ["pei-create", "student-management", "paee-authorization"],
    keywords: ["paee", "criar", "novo", "estudante", "atendimento especializado", "autorização"],
  },

  {
    id: "pei-create",
    title: "Como Criar um PEI",
    category: "paee-pei",
    description: "Instruções para criar um Plano Educacional Individualizado.",
    steps: [
      "Certifique-se de que o PAEE do estudante já existe e está autorizado",
      "Navegue até a lista de PEIs",
      'Clique em "Novo PEI"',
      "Selecione o PAEE (estudante) correspondente",
      "Escolha o curso",
      "Defina o ano letivo e semestre",
      "O PEI ficará vinculado ao vínculo ativo do estudante (matrícula, SIAPE, etc.)",
      "Defina a periodicidade de avaliação (mensal, bimestral, trimestral, semestral ou anual)",
      "Adicione disciplinas conforme necessário",
      "Configure os módulos do PEI",
      "Salve as alterações",
    ],
    tips: [
      "Cada PEI é vinculado a um PAEE específico",
      "Um estudante pode ter múltiplos PEIs para diferentes cursos ou períodos",
      "A periodicidade de avaliação do PEI determina o prazo máximo para PEAs e RAIs",
      "PEAs devem ter periodicidade ≤ PEI, e RAIs devem ter periodicidade ≤ PEI",
      "Coordenadores de curso têm acesso aos PEIs dos seus cursos",
    ],
    relatedTopics: ["paee-create", "pea-create", "disciplines-management", "deadline-alerts"],
    keywords: ["pei", "plano educacional", "criar", "módulos", "disciplinas", "periodicidade"],
  },

  {
    id: "pea-create",
    title: "Como Criar um PEA",
    category: "paee-pei",
    description: "Como criar um Plano de Ensino Adaptado para uma disciplina específica.",
    steps: [
      "Acesse o PEI do estudante",
      'Na seção de disciplinas, clique em "Adicionar PEA"',
      "O PEA é criado automaticamente para uma disciplina específica do PEI",
      "Cada disciplina pode ter apenas 1 PEA",
      "Atribua um docente responsável",
      "Preencha os módulos do PEA com as adaptações necessárias",
      "Configure objetivos, metodologias e avaliações adaptadas",
      "Use o sistema de comentários para comunicação com o coordenador",
      "Salve o documento",
    ],
    tips: [
      "O PEA detalha as adaptações específicas para cada disciplina",
      "Professores são responsáveis por preencher os PEAs das suas disciplinas",
      "O coordenador pode revisar e aprovar os PEAs",
      "Use comentários para dúvidas, sugestões ou esclarecimentos com o coordenador",
    ],
    relatedTopics: ["pei-create", "rai-create", "teacher-management", "pea-rai-comments"],
    keywords: ["pea", "plano de ensino adaptado", "disciplina", "professor", "adaptações", "comentários"],
  },

  {
    id: "rai-create",
    title: "Como Criar um RAI",
    category: "paee-pei",
    description: "Instruções para criar um Relatório de Acompanhamento Individual.",
    steps: [
      "Acesse o PEA correspondente",
      'Clique em "Novo RAI"',
      "O RAI é vinculado a um PEA específico",
      "Cada PEA pode ter múltiplos RAIs ao longo do tempo",
      "Registre o período de acompanhamento",
      "Documente:",
      "  • Progressos observados",
      "  • Dificuldades enfrentadas",
      "  • Ajustes necessários nas estratégias",
      "  • Observações relevantes",
      "Use comentários para comunicação rápida com coordenadores e docentes",
      "Salve o relatório",
    ],
    tips: [
      "RAIs devem ser criados periodicamente conforme definido no PEI",
      "Use linguagem clara e objetiva",
      "Registre tanto sucessos quanto desafios",
      "Os RAIs ajudam a acompanhar a evolução do estudante ao longo do tempo",
      "Use o sistema de comentários para comunicação com o coordenador e outros professores",
    ],
    relatedTopics: ["pea-create", "pei-monitoring", "pea-rai-comments"],
    keywords: ["rai", "relatório", "acompanhamento", "progresso", "avaliação", "comentários"],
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
    id: "reports-overview",
    title: "Visão Geral dos Relatórios",
    category: "relatorios",
    description: "Entenda os diferentes tipos de relatórios disponíveis no sistema.",
    steps: [
      'Acesse o menu "Relatórios"',
      "Escolha o tipo de relatório desejado:",
      "  • Estatísticas Gerais: Visão geral do sistema",
      "  • Por Curso: Dados agregados por curso",
      "  • Por Docente: Informações sobre professores",
      "  • Prazos: Alertas de vencimento",
      "Configure os filtros (período, status, etc.)",
      "Visualize ou exporte os dados",
    ],
    tips: [
      "Relatórios podem ser filtrados por diferentes critérios",
      "Use os gráficos para análise visual rápida",
      "Exporte dados para análises mais detalhadas",
    ],
    relatedTopics: ["dashboard-overview", "export-pdf"],
    keywords: ["relatórios", "estatísticas", "dados", "análise", "exportar"],
  },
  {
    id: "paee-authorization",
    title: "Sistema de Autorização de PAEE",
    category: "paee-pei",
    description: "Como funciona o processo de autorização de PAEEs por estudantes e responsáveis.",
    steps: [
      "Ao criar um PAEE, o sistema verifica a idade do estudante",
      "Se o estudante for maior de 18 anos, ele mesmo deve autorizar",
      "Se o estudante for menor de 18 anos, o responsável deve autorizar",
      'A autorização pode ser "Autorizado", "Pendente" ou "Negado"',
      "Se negada, o coordenador pode solicitar novamente",
      "Quando o estudante completa 18 anos durante um PAEE ativo, é necessária re-autorização",
    ],
    tips: [
      "Estudantes e responsáveis recebem notificação para autorizar",
      "PAEEs não autorizados não podem ter PEIs criados",
      "A re-autorização é obrigatória quando o estudante fica maior de idade",
    ],
    relatedTopics: ["paee-create"],
    keywords: ["autorização", "responsável", "maior", "menor", "idade", "pendente", "negado"],
  },
  {
    id: "pea-rai-comments",
    title: "Sistema de Comentários em PEA/RAI",
    category: "paee-pei",
    description: "Como usar comentários para comunicação entre docentes, coordenadores e CLAI.",
    steps: [
      "Acesse o PEA ou RAI",
      "Role até a seção de comentários no final da página",
      "Digite seu comentário",
      'Clique em "Enviar Comentário"',
      "Todos os comentários ficam registrados com nome do autor e data",
    ],
    tips: [
      "Use comentários para dúvidas, sugestões ou esclarecimentos",
      "Comentários não substituem o preenchimento formal dos módulos",
      "Coordenadores recebem notificação de novos comentários",
    ],
    relatedTopics: ["pea-create", "rai-create"],
    keywords: ["comentário", "comunicação", "dúvida", "mensagem", "professor", "coordenador"],
  },
  {
    id: "deadline-alerts",
    title: "Alertas de Prazos",
    category: "dashboard",
    description: "Como funcionam os alertas automáticos de prazos próximos ao vencimento.",
    steps: [
      'Acesse "Demandas e Prazos" no sidebar',
      "Veja a lista de PEIs, PEAs e RAIs com prazos próximos",
      "Alertas são gerados automaticamente com base na periodicidade definida",
      "Alertas urgentes (3 dias ou menos) aparecem em destaque",
      "Alertas vencidos aparecem em vermelho",
    ],
    tips: [
      "Coordenadores veem alertas de todos os PEIs do seu curso",
      "Docentes veem alertas apenas dos seus PEAs/RAIs",
      "Prazos são calculados automaticamente com base na periodicidade",
    ],
    relatedTopics: ["dashboard-overview", "pei-create", "pea-create"],
    keywords: ["alerta", "prazo", "vencimento", "demanda", "urgente", "vencido"],
  },
  {
    id: "export-pdf",
    title: "Exportar Documentos em PDF",
    category: "relatorios",
    description: "Como exportar PAEEs, PEIs, PEAs e RAIs em formato PDF para impressão ou compartilhamento.",
    steps: [
      "Acesse o documento que deseja exportar (PAEE, PEI, PEA ou RAI)",
      'Clique no botão "Exportar PDF" no canto superior direito',
      "O sistema gerará um PDF formatado com todas as informações",
      "O PDF incluirá:",
      "  • Dados do estudante",
      "  • Todos os módulos preenchidos",
      "  • Assinaturas dos responsáveis",
      "  • Data de geração",
      "Salve ou imprima o PDF conforme necessário",
    ],
    tips: [
      "PDFs podem ser compartilhados com famílias e profissionais externos",
      "O layout é otimizado para impressão em folha A4",
      "Todos os PDFs incluem o logo e nome do Sistema SAEE",
    ],
    relatedTopics: ["reports-overview"],
    keywords: ["pdf", "exportar", "imprimir", "relatório", "documento", "salvar"],
  },

  // ============= CONFIGURAÇÕES =============
  {
    id: "settings-profile",
    title: "Alterar Dados do Perfil",
    category: "configuracoes",
    description: "Atualize suas informações pessoais e preferências.",
    steps: [
      "Clique no seu nome no canto superior direito",
      'Selecione "Perfil" ou acesse "Configurações" > "Perfil"',
      "Atualize:",
      "  • Nome",
      "  • Email",
      "  • Telefone",
      "  • Foto de perfil",
      'Clique em "Salvar Alterações"',
    ],
    tips: ["Alteração de email requer confirmação", "Foto de perfil aparece no cabeçalho"],
    relatedTopics: ["settings-password"],
    keywords: ["perfil", "dados pessoais", "editar"],
  },

  {
    id: "settings-password",
    title: "Alterar Senha",
    category: "configuracoes",
    description: "Troque sua senha de acesso ao sistema.",
    steps: [
      'Acesse "Configurações" > "Conta"',
      'Na seção "Segurança", clique em "Alterar Senha"',
      "Digite a senha atual",
      "Digite a nova senha (mínimo 8 caracteres, incluindo maiúsculas, minúsculas, números e caracteres especiais)",
      "Confirme a nova senha",
      'Clique em "Atualizar Senha"',
    ],
    tips: [
      "Use senhas fortes e únicas",
      "Troque sua senha regularmente",
      "Não compartilhe sua senha com outros usuários",
    ],
    relatedTopics: ["settings-profile"],
    keywords: ["senha", "alterar", "segurança"],
  },
];

export const glossary = [
  {
    term: "PAEE",
    definition:
      "Plano de Atendimento Educacional Especializado - Documento inicial que identifica as necessidades do estudante e define o atendimento especializado.",
  },
  {
    term: "PEI",
    definition:
      "Plano Educacional Individualizado - Documento que estabelece objetivos, estratégias e recursos para o estudante em todas as suas disciplinas.",
  },
  {
    term: "PEA",
    definition:
      "Plano de Ensino Adaptado - Documento criado pelo docente que adapta o plano de ensino da disciplina às necessidades específicas do estudante.",
  },
  {
    term: "RAI",
    definition:
      "Relatório de Acompanhamento Individual - Documento periódico que avalia o progresso do estudante e a efetividade das adaptações realizadas.",
  },
  {
    term: "CLAI",
    definition:
      "Coordenação Local de Acessibilidade e Inclusão - Equipe responsável pela gestão dos PAEEs e apoio aos estudantes.",
  },
  {
    term: "RLS",
    definition:
      "Row Level Security (Segurança em Nível de Linha) - Sistema de permissões que controla quem pode ver e editar cada registro no banco de dados.",
  },
  {
    term: "Vínculo Ativo",
    definition:
      "Relação atual do usuário com a instituição. Um usuário pode ter apenas 1 vínculo ativo por vez (ex: docente em um campus específico).",
  },
  {
    term: "Periodicidade",
    definition:
      "Frequência de avaliação/acompanhamento definida no PEI (mensal, bimestral, trimestral, semestral ou anual). PEAs e RAIs devem ter periodicidade igual ou menor.",
  },
  {
    term: "Docente Titular",
    definition: "Professor responsável principal por uma disciplina.",
  },
  {
    term: "Docente Substituto",
    definition:
      "Professor que assume temporariamente uma disciplina (ex: em caso de licença ou afastamento do titular).",
  },
];
