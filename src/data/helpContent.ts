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
    description: 'Processo completo de criação e autorização de um registro PAEE (6 módulos + autorização)',
    steps: [
      'Acesse o menu "PAEE/PEI" > "Gerenciar PAEEs"',
      'Clique em "Novo PAEE"',
      'ETAPA 1 - Seleção de Grupo:',
      '  • Se você é CLAI ou Administrador de um grupo específico: o grupo será selecionado automaticamente',
      '  • Se você é Administrador Geral: selecione manualmente o grupo (campus/unidade)',
      'ETAPA 2 - Seleção de Estudante:',
      '  • Use o combobox para buscar por nome ou matrícula',
      '  • Estudantes menores de idade SEM responsável cadastrado aparecerão BLOQUEADOS (ícone vermelho)',
      '  • Cadastre um responsável na página "Usuários" antes de criar o PAEE',
      '  • Apenas estudantes maiores OU menores com responsável podem ter PAEE criado',
      'Clique em "Criar PAEE" para criar com status "Em elaboração"',
      'Você será redirecionado para o Módulo 1',
      'ETAPA 3 - Preencher os 6 Módulos Obrigatórios:',
      '  • Módulo 1: Informações educacionais atuais (ano ingresso, escolaridade, motivo encaminhamento)',
      '  • Módulo 2: Dados pessoais do estudante (em 2 abas: Informações Pessoais + Autonomia nas AVDs)',
      '  • Módulo 3: Dados pessoais da família (responsáveis, renda familiar, acesso à internet)',
      '  • Módulo 4: Escolarização prévia (creche, pré-escola, alfabetização, quantas escolas frequentou)',
      '  • Módulo 5: Escolarização na instituição (histórico escolar, dificuldades, desempenho)',
      '  • Módulo 6: Autorização para criação do PEI (workflow de solicitação)',
      'ETAPA 4 - Solicitar Autorização (Módulo 6):',
      '  • Após preencher Módulos 1-5, acesse o Módulo 6',
      '  • Clique em "Solicitar Autorização"',
      '  • Sistema identifica automaticamente quem deve autorizar:',
      '    - Estudante MENOR de 18 anos → Responsável legal recebe solicitação',
      '    - Estudante MAIOR de 18 anos → Próprio estudante recebe solicitação',
      '  • Notificação é enviada ao autorizador',
      'ETAPA 5 - Resposta do Autorizador (Responsável/Estudante):',
      '  • Autorizador acessa "Meu Perfil" ou link na notificação',
      '  • Visualiza todos os dados do PAEE (6 módulos)',
      '  • No Módulo 6, escolhe "Autorizar" ou "Não Autorizar"',
      '  • Preenche formulário obrigatório:',
      '    - Nome completo',
      '    - CPF (com validação)',
      '    - Assinatura digital',
      '    - Observações (opcional)',
      '  • Clica em "Enviar Resposta"',
      'ETAPA 6 - Confirmação pelo CLAI:',
      '  • CLAI recebe notificação da resposta',
      '  • Acessa o Módulo 6 do PAEE',
      '  • Visualiza a resposta (autorizada ou negada)',
      '  • Clica em "Seguir com Autorização" OU "Concluir sem PEI"',
      '  • Se autorizado: PAEE fica com status "Ativo" e permite criação de PEIs',
      '  • Se negado: PAEE fica "Ativo" mas SEM criação de PEIs, e gera "Declaração de Recusa" em PDF',
      'ETAPA 7 - Re-autorização (se necessário):',
      '  • Se estudante menor se tornar maior de idade APÓS autorização inicial, o sistema detecta',
      '  • CLAI pode clicar em "Reencaminhar Solicitação de Autorização" no Módulo 6',
      '  • Nova solicitação é enviada ao estudante (agora maior de idade)',
      '  • Processo se repete a partir da ETAPA 5'
    ],
    tips: [
      'PAEE só pode ser criado por CLAI ou Administradores',
      'Estudantes menores de idade DEVEM ter responsável cadastrado antes de criar PAEE',
      'Todos os 6 módulos devem ser preenchidos antes de solicitar autorização',
      'O sistema salva automaticamente os dados conforme você preenche (não precisa clicar em "Salvar")',
      'Se autorização for negada, uma "Declaração de Recusa" é gerada automaticamente em PDF',
      'PAEEs autorizados não podem ser editados - apenas visualizados',
      'Se o estudante mudar de menor para maior de idade, é necessária nova autorização dele mesmo',
      'Você pode navegar entre os módulos livremente durante o preenchimento',
      'Use o botão "Finalizar PAEE" apenas APÓS a autorização estar confirmada',
      'A barra de progresso no topo mostra quais módulos já foram preenchidos'
    ],
    relatedTopics: ['paee-modules', 'paee-authorize', 'pei-create', 'users-create'],
    keywords: ['criar paee', 'novo estudante', 'cadastro', 'autorização', 'módulos', 'responsável', 'menor de idade']
  },
  {
    id: 'paee-modules',
    title: 'Módulos do PAEE: O que preencher em cada um',
    category: 'paee-pei',
    description: 'Guia detalhado dos 6 módulos obrigatórios do PAEE e o que deve ser preenchido em cada um',
    steps: [
      'MÓDULO 1 - Informações Educacionais Atuais:',
      '  • Nome do estudante (preenchido automaticamente)',
      '  • Ano de ingresso na instituição *',
      '  • Escolaridade atual (Fundamental, Médio, Superior, Pós) *',
      '  • Situação acadêmica (Cursando, Trancado, etc.) *',
      '  • Motivo do encaminhamento (pode marcar múltiplos): Deficiência Física, Intelectual, Baixa Visão, Cegueira, Visão Monocular, Deficiência Auditiva, Surdez, Surdocegueira, TEA, Outra situação',
      '',
      'MÓDULO 2 - Dados Pessoais do Estudante (2 abas):',
      '  ABA "Informações Pessoais":',
      '    • Nome completo (preenchido automaticamente)',
      '    • Data de nascimento (preenchida automaticamente)',
      '    • Gênero *',
      '    • Telefone para contato/WhatsApp *',
      '    • E-mail (preenchido automaticamente)',
      '    • Possui filhos? Se sim, quantos?',
      '    • Beneficiário de programa social? (BPC, Auxílio Brasil, Outro)',
      '    • Trabalha? Se sim: horário, jornada, dias',
      '    • Mapa de interesses (17 perguntas sobre sentimentos, objetivos, sonhos)',
      '    • Autonomia - Comportamento (casa, escola, responsáveis, irmãos, outras pessoas)',
      '    • Lazer e Sono (preferências, qualidade)',
      '  ABA "Autonomia nas AVDs" (Atividades da Vida Diária):',
      '    • 16 atividades avaliadas (Independente / Precisa de apoio / Não realiza):',
      '      - Alimentar-se, Dormir, Acordar, Locomover-se em casa',
      '      - Utilizar banheiro, Escovar dentes, Tomar banho, Vestir-se',
      '      - Estudar, Organizar/limpar o lar, Organizar material escolar',
      '      - Sair de casa sozinho, Ir à casa de parentes, Ir a passeios',
      '      - Ir à escola, Interagir com pares',
      '    • Necessita apoio em outra atividade? Especifique',
      '',
      'MÓDULO 3 - Dados Pessoais da Família:',
      '  • Responsáveis (nome, CPF, parentesco, telefone, e-mail, data nascimento)',
      '  • Membros que convivem com o estudante (marcar múltiplos)',
      '  • Renda familiar aproximada *',
      '  • Acesso à internet no domicílio? *',
      '  • Tipo de moradia',
      '  • Quantidade de pessoas na residência',
      '',
      'MÓDULO 4 - Escolarização Prévia (informações da família):',
      '  • Frequentou creche? *',
      '  • Frequentou pré-escola? *',
      '  • Onde foi alfabetizado(a)? *',
      '  • Em quantas escolas estudou? *',
      '  • Participou de algum atendimento educacional especializado?',
      '  • Descreva a trajetória escolar do estudante',
      '',
      'MÓDULO 5 - Escolarização (informações da instituição):',
      '  • Histórico escolar do estudante *',
      '  • Disciplinas em que apresenta dificuldade *',
      '  • Disciplinas em que apresenta bom desempenho *',
      '  • Observações adicionais sobre o desempenho acadêmico',
      '',
      'MÓDULO 6 - Autorização para Criação do PEI:',
      '  • Sistema de workflow de autorização (ver tutorial "Como criar um PAEE")',
      '  • CLAI solicita → Responsável/Estudante responde → CLAI confirma',
      '  • Diferencia menor de idade (responsável autoriza) vs. maior (estudante autoriza)',
      '  • Permite re-autorizações se necessário',
      '  • Gera "Declaração de Recusa" se autorização negada'
    ],
    tips: [
      'Campos marcados com * são obrigatórios',
      'O sistema salva automaticamente conforme você preenche',
      'Você pode navegar entre os módulos livremente (não precisa preencher em ordem)',
      'Módulos 1-5 podem ser preenchidos de forma independente',
      'Módulo 6 só deve ser acessado APÓS Módulos 1-5 estarem completos',
      'A barra de progresso mostra quais módulos têm dados preenchidos',
      'Módulo 2 está dividido em 2 abas para melhor organização',
      'Dados do estudante (nome, data nascimento, e-mail) vêm do cadastro em "Usuários"',
      'Se dados automáticos estiverem incorretos, corrija em "Usuários" primeiro'
    ],
    relatedTopics: ['paee-create', 'users-create', 'paee-authorize'],
    keywords: ['módulos paee', 'preencher paee', 'dados estudante', 'autorização', 'avds', 'escolarização']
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
      "  • Nome completo *",
      "  • Email institucional *",
      "  • CPF (apenas números) *",
      "  • Tipo de usuário *",
      "  • Matrícula/Identificador *",
      "SENHA AUTOMÁTICA: O sistema gera automaticamente uma senha temporária de 8 caracteres",
      "  • Após criar, você verá a senha gerada em um popup",
      "  • Copie a senha e repasse ao usuário",
      "  • O usuário DEVERÁ trocar a senha no primeiro acesso",
      "Se for DOCENTE:",
      "  • Escolha o papel: Titular ou Substituto",
      "  • Se for o PRIMEIRO docente cadastrado, será automaticamente Titular",
      "Se for ESTUDANTE menor de idade:",
      "  • Preencha a data de nascimento",
      "  • Sistema verificará se é menor de 18 anos",
      "  • Vincule um responsável (opcional, pode vincular depois)",
      "  • Estudantes menores SEM responsável NÃO podem ter PAEE criado",
      "Se for RESPONSÁVEL:",
      "  • Preencha a data de nascimento",
      "  • Vincule estudantes menores de 18 anos (opcional)",
      'Clique em "Criar Usuário"',
      "Copie a senha temporária exibida e repasse ao usuário"
    ],
    tips: [
      "CPF e Email devem ser únicos no sistema",
      "A senha temporária aparece APENAS UMA VEZ após criação - copie imediatamente",
      "Senhas temporárias têm 8 caracteres (maiúsculas, minúsculas, números)",
      "Usuários são OBRIGADOS a trocar senha no primeiro acesso",
      "Estudantes menores sem responsável ficam BLOQUEADOS para criação de PAEE",
      "Docentes podem ter papel Titular (principal) ou Substituto (temporário)",
      "Primeiro docente do sistema é automaticamente Titular",
      "Responsáveis podem supervisionar múltiplos estudantes menores",
      'Use o tipo "Colaborador externo" para profissionais de outras instituições',
      "Você pode vincular responsáveis posteriormente em 'Gerenciar Vínculos'"
    ],
    relatedTopics: ["user-bonds", "permission-groups", "paee-create"],
    keywords: ["usuário", "adicionar", "cadastrar", "criar", "senha", "docente", "estudante", "responsável", "menor de idade"]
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
    description: "Cadastre cursos com sua estrutura de níveis, formações e turnos.",
    steps: [
      'Acesse "Cursos" no sidebar',
      'Clique em "Adicionar Curso"',
      "Preencha:",
      "  • Nome do curso * (ex: 'Técnico em Informática')",
      "  • Nível (Técnico, Especialização Técnica, Graduação, Pós-Graduação)",
      "    - Você pode adicionar novos níveis personalizados",
      "  • Formação (depende do nível escolhido):",
      "    - Técnico: Integrado ou Subsequente",
      "    - Especialização Técnica: Especialização Técnica",
      "    - Graduação: Tecnológico, Bacharelado, Licenciatura",
      "    - Pós-Graduação: Especialização, Mestrado, Doutorado",
      "    - Você pode adicionar novas formações personalizadas",
      "  • Grupo de permissão (campus) - opcional",
      "  • Coordenador (deve ser docente no grupo) - opcional",
      "  • Turnos oferecidos (marque todos que se aplicam):",
      "    - Matutino, Vespertino, Noturno, Integral",
      "  • Curso Ativo (marque se o curso está ativo)",
      "Após salvar, adicione a estrutura curricular:",
      "  • Acesse a hierarquia do curso",
      "  • Adicione Anos/Períodos (1º Ano, 2º Ano, etc.)",
      "  • Adicione Semestres dentro de cada ano",
      "  • Adicione Disciplinas em cada semestre",
      "  • Para cada disciplina, adicione docentes (titulares e/ou substitutos)"
    ],
    tips: [
      "Campos Nome e Turnos são obrigatórios",
      "Nível e Formação são opcionais mas recomendados",
      "Você pode criar níveis e formações personalizados além dos padrões",
      "Cursos sem coordenador podem ser salvos, mas é recomendado atribuir um",
      'Coordenador precisa estar no perfil "Coordenadores de Cursos" do grupo',
      "Cursos inativos não aparecem em seleções, mas mantêm dados históricos",
      "Disciplinas sem docentes ativos impedem criação de PEAs/RAIs",
      "Use a visualização em árvore (hierarquia) para ver toda a estrutura",
      "Turnos podem ser múltiplos (ex: Matutino + Noturno)",
      "Grupos de permissão controlam quem pode gerenciar o curso"
    ],
    relatedTopics: ["discipline-teachers", "course-hierarchy"],
    keywords: ["curso", "cadastrar", "criar", "estrutura", "nível", "formação", "turnos"]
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