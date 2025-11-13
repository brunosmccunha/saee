export interface HelpTopic {
  id: string;
  title: string;
  category: string;
  description: string;
  prerequisites?: string[]; // Novo campo: pré-requisitos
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
      "ALERTAS DE AUTORIZAÇÃO (topo):",
      "  • Veja PAEEs pendentes de autorização (responsáveis/estudantes devem responder)",
      "  • Clique para acessar diretamente o Módulo 6 e autorizar",
      "CARDS DE ESTATÍSTICAS:",
      "  • Total de usuários cadastrados",
      "  • Total de cursos ativos",
      "  • Total de PEIs criados",
      "  • Total de demandas (alertas de prazo)",
      "ALERTAS DE PRAZOS (seção inferior):",
      "  • Veja prazos próximos de vencer (PEIs, PEAs, RAIs)",
      "  • Alertas vermelhos: vencidos ou muito próximos",
      "  • Alertas amarelos: prazos com tempo razoável",
      "NOTIFICAÇÕES RECENTES:",
      "  • Veja últimas 5 notificações do sistema",
      "  • Clique para ir direto ao documento relacionado"
    ],
    tips: [
      "Os números nos cards de estatísticas são clicáveis e levam para a página específica",
      "Alertas de autorização aparecem APENAS para CLAIs e Administradores",
      "Alertas de prazos aparecem conforme seu perfil (coordenador vê todos, professor vê só seus PEAs)",
      "Alertas vermelhos indicam prazos vencidos ou muito próximos (< 3 dias)",
      "Alertas amarelos indicam prazos próximos (< 7 dias)",
      "Notificações ficam destacadas até você clicar nelas",
      "Use o sino no topo da página para ver TODAS as notificações",
      "Dashboard é atualizado em tempo real quando outros usuários fazem alterações"
    ],
    keywords: ["dashboard", "visão geral", "estatísticas", "métricas", "alertas", "autorização", "prazos"],
  },

  // ============= PAEE/PEI/PEA/RAI =============
  {
    id: 'paee-create',
    title: 'Como criar um PAEE',
    category: 'paee-pei',
    description: 'Passo a passo para criar e autorizar um registro PAEE',
    prerequisites: [
      '✅ Ter ao menos 1 grupo (campus/unidade) cadastrado',
      '✅ Ter estudante cadastrado no sistema',
      '✅ Se estudante menor de 18 anos: ter responsável cadastrado e vinculado',
      '✅ Estudante deve ter vínculo ativo com curso',
      '✅ Usuário precisa ter perfil CLAI ou Administrador'
    ],
    steps: [
      'Acesse "PAEE/PEI" > "Gerenciar PAEEs"',
      'Clique em "Novo PAEE"',
      'Selecione o grupo (campus/unidade) se necessário',
      'Selecione o estudante (busque por nome ou matrícula)',
      'Clique em "Criar PAEE"',
      'Preencha os 6 módulos obrigatórios:',
      '  • Módulo 1: Informações educacionais',
      '  • Módulo 2: Dados pessoais (em 2 abas)',
      '  • Módulo 3: Dados da família',
      '  • Módulo 4: Escolarização prévia',
      '  • Módulo 5: Histórico na instituição',
      '  • Módulo 6: Autorização',
      'No Módulo 6, clique em "Solicitar Autorização"',
      'O responsável ou estudante receberá notificação para autorizar',
      'Após resposta, acesse o Módulo 6 e confirme a autorização'
    ],
    tips: [
      'Estudantes menores de idade precisam ter responsável cadastrado',
      'O sistema salva automaticamente conforme você preenche',
      'A barra de progresso mostra quais módulos foram preenchidos',
      'Se autorização for negada, gera declaração de recusa em PDF',
      'PAEEs autorizados ficam em modo somente leitura'
    ],
    relatedTopics: ['paee-modules', 'pei-create', 'users-create'],
    keywords: ['criar paee', 'novo estudante', 'cadastro', 'autorização', 'módulos']
  },
  {
    id: 'paee-modules',
    title: 'Módulos do PAEE',
    category: 'paee-pei',
    description: 'Visão geral dos 6 módulos obrigatórios do PAEE',
    steps: [
      'MÓDULO 1 - Informações Educacionais:',
      '  • Ano de ingresso, escolaridade, situação acadêmica',
      '  • Motivo do encaminhamento (deficiências, TEA, etc.)',
      '',
      'MÓDULO 2 - Dados Pessoais (2 abas):',
      '  • Aba 1: Informações pessoais, contatos, mapa de interesses',
      '  • Aba 2: Autonomia nas atividades da vida diária (AVDs)',
      '',
      'MÓDULO 3 - Dados da Família:',
      '  • Responsáveis, renda familiar, moradia, acesso à internet',
      '',
      'MÓDULO 4 - Escolarização Prévia:',
      '  • Histórico educacional (creche, pré-escola, alfabetização)',
      '',
      'MÓDULO 5 - Escolarização na Instituição:',
      '  • Histórico escolar, dificuldades e desempenho',
      '',
      'MÓDULO 6 - Autorização:',
      '  • Processo de solicitação e confirmação de autorização'
    ],
    tips: [
      'O sistema salva automaticamente conforme você preenche',
      'Você pode navegar entre os módulos livremente',
      'A barra de progresso mostra os módulos preenchidos',
      'Dados básicos do estudante vêm do cadastro em "Usuários"'
    ],
    relatedTopics: ['paee-create', 'users-create'],
    keywords: ['módulos paee', 'preencher paee', 'dados estudante']
  },
  {
    id: 'pei-create',
    title: 'Como criar um PEI',
    category: 'paee-pei',
    description: 'Processo de criação do Plano Educacional Individualizado',
    prerequisites: [
      '✅ PAEE criado e autorizado (status "Autorizado")',
      '✅ Curso cadastrado com períodos/semestres',
      '✅ Coordenador do curso definido',
      '✅ Estudante com vínculo ativo no curso',
      '✅ Usuário precisa ter perfil CLAI, Coordenador ou Administrador'
    ],
    steps: [
      'Acesse "PAEE/PEI" > "Gerenciar PAEEs"',
      'Localize o PAEE autorizado do estudante',
      'Clique em "Criar PEI"',
      'Selecione o coordenador, curso, período e turno',
      'Defina a periodicidade de avaliação (mensal, bimestral, trimestral, semestral ou anual)',
      'Defina dias de antecedência para alertas (padrão: 7 dias)',
      'Preencha os 5 módulos principais (Módulos 7-11)',
      'Adicione disciplinas ao PEI',
      'Salve o PEI'
    ],
    tips: [
      'O PAEE deve estar autorizado antes de criar o PEI',
      'A periodicidade define quando o PEI deve ser reavaliado',
      'PEIs com periodicidade aparecem na página "Demandas"',
      'Disciplinas adicionadas criam PEAs automaticamente'
    ],
    relatedTopics: ['pea-create', 'deadline-alerts', 'consolidated-view'],
    keywords: ['criar pei', 'plano educacional', 'periodicidade']
  },
  {
    id: 'pea-create',
    title: 'Como criar um PEA',
    category: 'paee-pei',
    description: 'PEAs são criados automaticamente ao adicionar disciplinas ao PEI',
    prerequisites: [
      '✅ PEI criado',
      '✅ Disciplinas cadastradas no sistema',
      '✅ Disciplinas vinculadas ao curso/período do PEI',
      '✅ Docentes atribuídos às disciplinas',
      '✅ Usuário precisa ter perfil Coordenador ou Administrador para adicionar disciplinas'
    ],
    steps: [
      'Acesse o PEI correspondente',
      'Vá para "Disciplinas e PEAs"',
      'Clique em "Adicionar Disciplina"',
      'Selecione a disciplina e atribua professor(es)',
      'Um PEA é criado automaticamente para cada professor',
      'O professor preenche o módulo do PEA',
      'Opcionalmente, defina periodicidade (deve ser ≤ periodicidade do PEI)',
      'Ao concluir o PEA, um RAI é criado automaticamente'
    ],
    tips: [
      'PEAs são sempre criados automaticamente',
      'A periodicidade do PEA deve ser menor ou igual à do PEI',
      'PEAs sem periodicidade não aparecem em "Demandas"',
      'Professores recebem notificação ao serem atribuídos'
    ],
    relatedTopics: ['pei-create', 'rai-create', 'deadline-alerts'],
    keywords: ['pea', 'disciplina', 'professor']
  },
  {
    id: 'rai-create',
    title: 'Como criar um RAI',
    category: 'paee-pei',
    description: 'RAIs são criados automaticamente ao concluir um PEA',
    prerequisites: [
      '✅ PEA criado e vinculado a uma disciplina',
      '✅ PEA preenchido completamente (módulo concluído)',
      '✅ Usuário precisa ser o docente da disciplina ou Administrador'
    ],
    steps: [
      'Acesse o PEA correspondente',
      'Preencha completamente o módulo do PEA',
      'Marque o PEA como "Concluído"',
      'O sistema cria automaticamente um RAI vinculado',
      'Acesse o RAI criado',
      'Preencha as seções de avaliação (satisfação, progresso, habilidades)',
      'Salve o RAI'
    ],
    tips: [
      'RAIs são sempre criados automaticamente ao concluir PEAs',
      'O RAI herda a periodicidade do PEA',
      'RAIs sem periodicidade não aparecem em "Demandas"',
      'Use RAIs para documentar o progresso do estudante ao longo do tempo'
    ],
    relatedTopics: ['pea-create', 'deadline-alerts', 'reports'],
    keywords: ['rai', 'relatório', 'avaliação', 'automático']
  },
  {
    id: 'deadline-alerts',
    title: 'Sistema de Alertas de Prazos (Demandas)',
    category: 'paee-pei',
    description: 'Como usar a página de Demandas para acompanhar prazos',
    steps: [
      'Acesse "Demandas" no menu',
      'Visualize alertas de PEIs, PEAs e RAIs com prazos próximos',
      'Filtre por tipo, status ou prazo',
      'Clique em um alerta para acessar o documento',
      'Preencha ou atualize o documento',
      'O alerta é removido após conclusão'
    ],
    tips: [
      'Apenas documentos com periodicidade aparecem em "Demandas"',
      'Cores indicam urgência: vermelho (vencido/próximo), amarelo (tempo razoável)',
      'Configure dias de antecedência ao criar PEI/PEA',
      'Notificações são enviadas quando novos alertas são gerados'
    ],
    relatedTopics: ['pei-create', 'pea-create', 'rai-create'],
    keywords: ['alertas', 'prazos', 'demandas', 'vencimento']
  },

  // ============= USUÁRIOS =============
  {
    id: "user-create",
    title: "Como Adicionar um Usuário",
    category: "usuarios",
    description: "Cadastre usuários no sistema",
    prerequisites: [
      '✅ Ter ao menos 1 grupo (campus/unidade) cadastrado',
      '✅ Usuário precisa ter perfil Administrador ou CLAI'
    ],
    steps: [
      'Acesse "Usuários" no menu',
      'Clique em "Adicionar Usuário"',
      "Preencha os dados obrigatórios: nome, email, CPF, tipo, matrícula",
      "Defina data de nascimento (se estudante ou responsável)",
      "Vincule responsável (se estudante menor de idade)",
      'Clique em "Criar Usuário"',
      "Copie a senha temporária exibida e repasse ao usuário"
    ],
    tips: [
      "A senha temporária aparece APENAS UMA VEZ - copie imediatamente",
      "Usuários devem trocar a senha no primeiro acesso",
      "Estudantes menores sem responsável não podem ter PAEE criado",
      "CPF e Email devem ser únicos",
      "Você pode vincular responsáveis depois em 'Gerenciar Vínculos'"
    ],
    relatedTopics: ["user-bonds", "permission-groups", "paee-create"],
    keywords: ["usuário", "adicionar", "cadastrar", "senha"]
  },

  {
    id: "user-bonds",
    title: "Gerenciar Vínculos de Usuários",
    category: "usuarios",
    description: "Usuários podem ter múltiplos vínculos (ex: docente em dois campi diferentes).",
    prerequisites: [
      '✅ Usuário já cadastrado no sistema',
      '✅ Cursos cadastrados (se vínculo for de Estudante)',
      '✅ Usuário precisa ter perfil Administrador'
    ],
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
    description: "Organize usuários em grupos e perfis",
    prerequisites: [
      '✅ Usuário precisa ter perfil Administrador do Sistema'
    ],
    steps: [
      'Acesse "Grupos de Permissão"',
      'Clique em "Criar Grupo"',
      'Nomeie o grupo (ex: "Campus Porto Alegre")',
      "5 perfis padrão são criados automaticamente: Administradores, CLAI, Coordenadores, Estudantes, Professores",
      "Adicione usuários aos perfis",
      "Personalize permissões de cada perfil",
    ],
    tips: [
      "Perfis padrão não podem ser excluídos",
      "Você pode criar perfis customizados",
      "Usuários podem estar em múltiplos perfis",
    ],
    relatedTopics: ["permission-profiles"],
    keywords: ["grupo", "permissão", "perfil"],
  },

  {
    id: "permission-profiles",
    title: "Configurar Perfis de Permissão",
    category: "permissoes",
    description: "Defina quais funcionalidades cada perfil pode acessar",
    prerequisites: [
      '✅ Grupo de permissão criado',
      '✅ Perfis criados (padrão ou customizados)',
      '✅ Usuário precisa ter perfil Administrador do Sistema'
    ],
    steps: [
      "Acesse o grupo desejado",
      "Clique no perfil a editar",
      'Na aba "Permissões", marque os acessos desejados',
      'Clique em "Salvar Permissões"',
    ],
    tips: [
      "Remover acesso ao menu oculta a opção do sidebar",
      "Usuários em múltiplos perfis somam as permissões",
    ],
    relatedTopics: ["permission-groups"],
    keywords: ["perfil", "permissão", "acesso"],
  },

  // ============= CURSOS =============
  {
    id: "course-create",
    title: "Como Cadastrar um Curso",
    category: "cursos",
    description: "Cadastre cursos e sua estrutura curricular",
    prerequisites: [
      '✅ Ter ao menos 1 grupo (campus/unidade) cadastrado',
      '✅ Coordenador do curso cadastrado (usuário tipo Docente ou TAE)',
      '✅ Usuário precisa ter perfil Administrador ou CLAI'
    ],
    steps: [
      'Acesse "Cursos"',
      'Clique em "Adicionar Curso"',
      "Preencha nome, nível, formação e turnos",
      "Defina grupo (campus) e coordenador",
      "Marque se o curso está ativo",
      'Clique em "Salvar"',
      "Adicione a estrutura curricular:",
      "  • Anos/Períodos",
      "  • Semestres",
      "  • Disciplinas",
      "  • Docentes para cada disciplina"
    ],
    tips: [
      "Nome e turnos são obrigatórios",
      "Você pode criar níveis e formações personalizados",
      "Use a hierarquia em árvore para ver toda a estrutura",
      "Cursos inativos mantêm dados históricos mas não aparecem em seleções"
    ],
    relatedTopics: ["discipline-teachers"],
    keywords: ["curso", "cadastrar", "estrutura"]
  },

  {
    id: "discipline-teachers",
    title: "Gerenciar Docentes de Disciplinas",
    category: "cursos",
    description: "Adicione, edite ou remova docentes (titulares e substitutos) de disciplinas.",
    prerequisites: [
      '✅ Curso cadastrado com estrutura (períodos/semestres)',
      '✅ Disciplinas cadastradas e vinculadas ao curso',
      '✅ Docentes cadastrados (tipo Docente ou TAE)',
      '✅ Usuário precisa ter perfil Administrador ou Coordenador do curso'
    ],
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
    definition: 'Processo formal onde o responsável legal (estudante menor de 18 anos) ou o próprio estudante (maior de 18 anos) autoriza o PAEE após revisão de todos os 6 módulos. O sistema envia notificação ao autorizador, que preenche formulário com nome, CPF (validado), assinatura e observações. CLAI confirma a resposta. Apenas PAEEs autorizados permitem criação de PEIs. Se um estudante menor se tornar maior de idade após autorização, nova autorização pelo próprio estudante pode ser solicitada (re-autorização).'
  },
  {
    term: 'Declaração de Recusa',
    definition: 'Documento PDF gerado automaticamente quando a autorização de PAEE é negada pelo responsável ou estudante. Contém dados do estudante, do autorizador, motivo da recusa e informações do grupo/campus. Serve como registro formal da não-autorização.'
  },
  {
    term: 'AVDs (Atividades da Vida Diária)',
    definition: 'Conjunto de 16 atividades básicas avaliadas no Módulo 2 do PAEE para medir a autonomia do estudante: alimentar-se, dormir, locomover-se, vestir-se, estudar, organizar material, interagir com pares, etc. Cada atividade é classificada como "Independente", "Precisa de apoio" ou "Não realiza".'
  },
  {
    term: 'Re-autorização de PAEE',
    definition: 'Processo onde o CLAI solicita nova autorização para um PAEE já autorizado anteriormente. Ocorre quando estudante menor de idade se torna maior (precisa autorizar ele mesmo), ou quando há necessidade de atualização da autorização. O fluxo é o mesmo da autorização inicial.'
  },
  {
    term: 'Senha Temporária',
    definition: 'Senha de 8 caracteres gerada automaticamente pelo sistema ao criar um novo usuário. É exibida apenas uma vez após a criação. O usuário é obrigado a trocar a senha no primeiro acesso ao sistema.'
  },
  {
    term: 'Papel do Docente',
    definition: 'Função atribuída a um docente em disciplinas. Pode ser "Titular" (professor principal e permanente) ou "Substituto" (professor temporário ou de licença). O primeiro docente cadastrado no sistema é sempre Titular.'
  },
  {
    term: 'Estudante Bloqueado',
    definition: 'Estudante menor de 18 anos sem responsável legal cadastrado. Aparece com ícone vermelho na seleção de estudantes e não pode ter PAEE criado até que um responsável seja vinculado.'
  },
  {
    term: 'Alerta de Autorização',
    definition: 'Notificação no dashboard indicando PAEEs que estão aguardando autorização do responsável ou estudante (Módulo 6). Visível apenas para CLAIs e Administradores.'
  }
];