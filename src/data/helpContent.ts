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
      "CÓDIGOS DE ATIVAÇÃO PENDENTES (se houver):",
      "  • Card mostra quantidade de códigos aguardando uso",
      "  • Clique em 'Ver códigos' para gerenciar",
      "  • Aparece apenas para Administradores",
      "ALERTAS DE PRAZOS (seção inferior):",
      "  • Veja prazos próximos de vencer (PEIs, PEAs, RAIs)",
      "  • Alertas vermelhos: vencidos ou muito próximos",
      "  • Alertas amarelos: prazos com tempo razoável",
      "NOTIFICAÇÕES RECENTES:",
      "  • Veja últimas 5 notificações do sistema",
      "  • Clique para ir direto ao documento relacionado"
    ],
    tips: [
      "Os cards de estatísticas são CLICÁVEIS - clique neles para ir direto à página correspondente (Usuários, Cursos, etc.)",
      "Alertas de autorização aparecem APENAS para CLAIs e Administradores",
      "Alertas de prazos aparecem conforme seu perfil (coordenador vê todos, professor vê só seus PEAs)",
      "Alertas vermelhos indicam prazos vencidos ou muito próximos (< 3 dias)",
      "Alertas amarelos indicam prazos próximos (< 7 dias)",
      "Notificações ficam destacadas até você clicar nelas",
      "Use o sino no topo da página para ver TODAS as notificações",
      "Dashboard é atualizado em tempo real quando outros usuários fazem alterações",
      "Card 'Códigos Pendentes' é clicável e leva direto para gerenciamento de códigos de ativação"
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
    description: "Cadastre usuários no sistema escolhendo entre senha temporária ou código de ativação (recomendado)",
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
      "",
      "ESCOLHER MÉTODO DE ATIVAÇÃO:",
      "  Você tem 2 opções:",
      "  ⚪ Senha Temporária (método tradicional):",
      "     - Sistema gera senha",
      "     - Usuário deve trocar no primeiro acesso",
      "     - Ideal para cadastros individuais urgentes",
      "  ⚪ Código de Ativação (RECOMENDADO):",
      "     - Sistema gera código único",
      "     - Usuário define própria senha",
      "     - Mais seguro e controlável",
      "     - Ideal para cadastros em massa",
      "",
      "SE ESCOLHER CÓDIGO DE ATIVAÇÃO:",
      "  • Após criar usuário, dialog mostra:",
      "    - Código gerado",
      "    - Link de ativação direto",
      "    - Opção de copiar",
      "  • Copie e envie ao usuário manualmente",
      "  • Válido por 7 dias",
      "",
      'Clique em "Criar Usuário"',
      "Copie a senha temporária OU código de ativação e repasse ao usuário"
    ],
    tips: [
      "A senha temporária aparece APENAS UMA VEZ - copie imediatamente",
      "Use Código de Ativação para: turmas inteiras, novos servidores, ou quando precisar distribuir fisicamente",
      "Use Senha Temporária para: cadastros urgentes individuais ou quando precisa de acesso imediato",
      "Usuários devem trocar a senha no primeiro acesso (senha temporária)",
      "Estudantes menores sem responsável não podem ter PAEE criado",
      "CPF e Email devem ser únicos",
      "Você pode vincular responsáveis depois em 'Gerenciar Vínculos'",
      "Card no Dashboard mostra quantos códigos estão pendentes - clique para gerenciar",
      "Você pode gerar código de ativação diretamente da lista de usuários clicando no ícone 📱 (QR Code)"
    ],
    relatedTopics: ["user-bonds", "permission-groups", "paee-create", "activation-codes-overview", "batch-activation-codes", "manage-activation-codes"],
    keywords: ["usuário", "adicionar", "cadastrar", "senha", "código", "ativação"]
  },

  {
    id: 'activation-codes-overview',
    title: 'Sistema de Códigos de Ativação',
    category: 'usuarios',
    description: 'Entenda como funciona o sistema de códigos de ativação para novos usuários e suas vantagens sobre senhas temporárias.',
    prerequisites: [
      '✅ Perfil Administrador ou Administrador do Sistema',
      '✅ Usuários cadastrados no sistema'
    ],
    steps: [
      '⚠️ IMPORTANTE: O código real aparece APENAS UMA VEZ',
      '  • No momento da geração (individual ou em lote)',
      '  • Após, sistema armazena apenas o hash (para segurança)',
      '  • Se usuário perder o código: gere um NOVO',
      '',
      'VISÃO GERAL:',
      '  • Códigos de ativação substituem senhas temporárias',
      '  • Mais seguro: usuário define própria senha',
      '  • Rastreável: saiba quem ativou e quando',
      '  • Flexível: válido por 7 dias (padrão)',
      '',
      'DIFERENÇAS ENTRE MÉTODOS:',
      '  Senha Temporária:',
      '    - Sistema gera senha fixa',
      '    - Enviada ao usuário',
      '    - Deve ser trocada no primeiro acesso',
      '    - Menos segura (pode ser interceptada)',
      '',
      '  Código de Ativação (RECOMENDADO):',
      '    - Sistema gera código único',
      '    - Enviado ao usuário manualmente',
      '    - Usuário acessa link e define própria senha',
      '    - Mais seguro e controlável',
      '',
      'QUANDO USAR CÓDIGOS:',
      '  • Cadastro em massa (turmas inteiras)',
      '  • Novos servidores/professores',
      '  • Situações onde você quer controle total',
      '  • Quando precisa distribuir fisicamente (impresso)',
      '',
      'FLUXO COMPLETO:',
      '1. Administrador gera código (individual ou em lote)',
      '2. Código é enviado ao usuário (manual - CSV, WhatsApp, email)',
      '3. Usuário acessa link /ativar-conta',
      '4. Insere código',
      '5. Define própria senha',
      '6. Conta ativada e pronta para uso',
      '',
      'ONDE ENCONTRAR:',
      '  • Página "Usuários" → Card "X códigos pendentes"',
      '  • Botão "Códigos de Ativação" no topo da página',
      '  • Tabela de Usuários → ícone 📱 (QR Code) para gerar código individual',
      '  • Ao criar novo usuário → escolher método de ativação'
    ],
    tips: [
      'Códigos expiram após 7 dias',
      'Um código só pode ser usado UMA vez',
      'Códigos usados ficam marcados no histórico com data/hora',
      'Códigos expirados aparecem em vermelho na lista',
      'CSV é baixado automaticamente na geração em lote',
      'Links de ativação podem ser enviados via WhatsApp, email ou impressos',
      'Sistema envia notificação ao usuário quando código é gerado (futuro)',
      'Método MAIS SEGURO que senha temporária',
      'Envio dos códigos é MANUAL por enquanto - você controla a distribuição',
      'O código original NÃO pode ser recuperado - apenas seu hash é armazenado'
    ],
    relatedTopics: ['batch-activation-codes', 'manage-activation-codes', 'user-create'],
    keywords: ['código', 'ativação', 'senha', 'segurança', 'cadastro', 'usuário', 'manual', 'hash']
  },

  {
    id: 'batch-activation-codes',
    title: 'Gerar Códigos de Ativação em Lote',
    category: 'usuarios',
    description: 'Aprenda a gerar múltiplos códigos de ativação de uma vez para facilitar cadastro em massa.',
    prerequisites: [
      '✅ Perfil Administrador ou Administrador do Sistema',
      '✅ Usuários já cadastrados no sistema',
      '✅ Usuários com força de troca de senha ativa (force_password_change = true)'
    ],
    steps: [
      'Acesse "Usuários"',
      'Localize o card "X códigos pendentes" (se houver) ou',
      'Clique no botão "Códigos de Ativação" no topo da página',
      'Na página de gerenciamento, clique em "Gerar Códigos em Lote"',
      '',
      'PASSO 1 - SELECIONAR USUÁRIOS:',
      '  Escolha um dos métodos:',
      '  ⚪ Todos os usuários sem conta ativa',
      '     (recomendado para cadastro inicial em massa)',
      '  ⚪ Filtrar por tipo de usuário',
      '     (ex: apenas Estudantes, apenas Docentes)',
      '  ⚪ Selecionar manualmente',
      '     (marque checkboxes na tabela)',
      '',
      'PASSO 2 - CONFIGURAR VALIDADE:',
      '  • Digite quantos dias o código será válido',
      '  • Padrão: 7 dias',
      '  • Sugestão: use 7-14 dias para distribuição controlada',
      '',
      'PASSO 3 - GERAR:',
      '  • Clique em "Gerar Códigos"',
      '  • Aguarde processamento (barra de progresso)',
      '  • Sistema gerará código para cada usuário selecionado',
      '',
      'PASSO 4 - RESULTADO:',
      '  • Veja estatísticas: "X gerados, Y erros"',
      '  • ⬇️ CSV é BAIXADO AUTOMATICAMENTE com os códigos',
      '  • Arquivo contém: Nome, Email, Código (real), Link de Ativação',
      '  • Guarde este arquivo com segurança - códigos não podem ser recuperados depois',
      '  • Opção "Copiar todos os links" também disponível',
      '',
      'EXEMPLO DE USO:',
      '  Cenário: 92 novos estudantes sem conta ativa',
      '  1. Selecione "Todos sem conta ativa"',
      '  2. Configure 7 dias',
      '  3. Gere códigos',
      '  4. Baixe CSV',
      '  5. Imprima ou envie links via WhatsApp em grupo'
    ],
    tips: [
      'O download do CSV é automático - salve o arquivo imediatamente',
      'CSV gerado contém: Nome | Email | Identificador | Código | Expira em | Link de Ativação',
      'Códigos no CSV são os reais (usáveis) - diferentes dos hashes na página de gerenciamento',
      'Você pode imprimir o CSV e entregar fisicamente aos usuários',
      'Links podem ser enviados via WhatsApp em grupo',
      'Se houver erro em algum código, a linha aparecerá destacada na tabela',
      'Códigos já gerados não serão regerados se você rodar novamente',
      'Use filtro por tipo para segmentar: ex: só professores, só alunos',
      'Processo é SEGURO e não expõe senhas',
      'Cada código é único e rastreável',
      'Para grandes volumes (>100), considere fazer em lotes menores',
      'Envio é MANUAL - você controla quando e como distribuir os códigos'
    ],
    relatedTopics: ['activation-codes-overview', 'manage-activation-codes'],
    keywords: ['lote', 'massa', 'múltiplos', 'csv', 'exportar', 'códigos', 'turma']
  },

  {
    id: 'manage-activation-codes',
    title: 'Gerenciar Códigos de Ativação Existentes',
    category: 'usuarios',
    description: 'Visualize, filtre e gerencie códigos de ativação já gerados no sistema.',
    prerequisites: [
      '✅ Perfil Administrador ou Administrador do Sistema',
      '✅ Códigos de ativação já gerados no sistema'
    ],
    steps: [
      'Acesse "Usuários"',
      'Clique no card "X códigos pendentes" OU',
      'Clique no botão "Códigos de Ativação" no topo',
      '',
      'VISUALIZAÇÃO DA TABELA:',
      'Colunas exibidas:',
      '  • Nome do usuário',
      '  • Email',
      '  • Identificador (matrícula/CPF)',
      '  • Status (badge colorido):',
      '    - 🟢 Verde: Usado (conta ativada)',
      '    - 🔴 Vermelho: Expirado (passou da data)',
      '    - 🟡 Amarelo: Pendente (aguardando uso)',
      '  • Data de criação',
      '  • Data de expiração',
      '  • Data de uso (se aplicável)',
      '',
      'FILTROS E ORDENAÇÃO:',
      '  • Buscar por nome ou email',
      '  • Filtrar por status: Todos | Pendentes | Usados | Expirados',
      '  • Ordenar colunas (clique no cabeçalho):',
      '    - Usuário (A-Z ou Z-A)',
      '    - Email (A-Z ou Z-A)',
      '    - Status',
      '    - Criado em (mais recente ou mais antigo)',
      '    - Expira em (próximo de expirar ou mais distante)',
      '',
      'PAGINAÇÃO:',
      '  • Controle na parte inferior da tabela',
      '  • Escolha quantos registros por página (10, 25, 50)',
      '  • Navegue entre páginas com setas',
      '',
      'SE USUÁRIO PERDEU O CÓDIGO:',
      '  ⚠️ Códigos NÃO podem ser recuperados (segurança)',
      '  • Vá para página "Usuários"',
      '  • Localize o usuário na tabela',
      '  • Clique no ícone 📱 (QR Code) na linha do usuário',
      '  • Gere um NOVO código de ativação',
      '',
      'NAVEGAÇÃO:',
      '  • Botão "← Voltar para Usuários" no topo'
    ],
    tips: [
      'Códigos em verde = usuário já ativou conta com sucesso',
      'Códigos em vermelho = expirados, precisam ser regerados',
      'Códigos em amarelo = ainda válidos, aguardando uso',
      'Use busca para encontrar usuário específico rapidamente',
      'Ordenação facilita identificar códigos próximos de expirar',
      'Paginação permite navegar grandes volumes de códigos',
      'O código original NÃO fica armazenado - apenas seu hash',
      'Se usuário perdeu código: gere um novo via ícone 📱 em Usuários',
      'Links de ativação seguem formato: /ativar-conta?code=CODIGO',
      'Histórico completo fica salvo no banco de dados',
      'Códigos usados NÃO podem ser reutilizados (segurança)'
    ],
    relatedTopics: ['activation-codes-overview', 'batch-activation-codes', 'user-create'],
    keywords: ['gerenciar', 'listar', 'filtrar', 'status', 'pendente', 'usado', 'expirado', 'ordenar', 'paginar']
  },

  {
    id: 'user-id-sync',
    title: 'Sincronização de IDs (Solução de Problemas Avançada)',
    category: 'usuarios',
    description: 'Ferramenta avançada para resolver problemas de usuários órfãos e inconsistências de IDs entre tabelas do sistema.',
    prerequisites: [
      '✅ Perfil Administrador do Sistema (obrigatório)',
      '⚠️ Funcionalidade AVANÇADA - usar com cautela',
      '⚠️ Entender riscos: altera autenticação de usuários',
      '⚠️ Recomendado: fazer backup antes de executar'
    ],
    steps: [
      'O QUE É SINCRONIZAÇÃO DE IDs:',
      '  • Sistema verifica se IDs da tabela "users" coincidem com "auth.users"',
      '  • Identifica "usuários órfãos" (sem autenticação)',
      '  • Corrige descasamentos de IDs',
      '',
      'QUANDO USAR:',
      '  ⚠️ Apenas em situações críticas:',
      '  • Alerta de "Usuários Órfãos" aparece na página de Usuários',
      '  • Usuários não conseguem fazer login (cadastrados mas sem auth)',
      '  • Migração de sistema antigo',
      '  • Restauração de backup',
      '',
      'COMO EXECUTAR:',
      '1. Acesse "Usuários"',
      '2. Se houver alerta vermelho "Usuários Órfãos detectados"',
      '3. Clique em "Dashboard de Auditoria"',
      '4. Você será levado para /sincronizar-ids',
      '5. Veja diagnóstico completo:',
      '   • Total de usuários',
      '   • Usuários com problema',
      '   • Detalhes de cada inconsistência',
      '6. Escolha modo:',
      '   • 🔍 Dry Run (simular sem alterar): RECOMENDADO primeiro',
      '   • ⚡ Executar (fazer alterações reais)',
      '7. Opcionalmente filtre por email específico',
      '8. Clique em "Executar Sincronização"',
      '9. Revise resultados detalhados',
      '',
      'AVISOS IMPORTANTES:',
      '  ⚠️ Processo ALTERA autenticação de usuários',
      '  ⚠️ Usuários afetados precisarão REDEFINIR SENHA',
      '  ⚠️ Use "Dry Run" primeiro para ver o que será alterado',
      '  ⚠️ Se possível, sincronize USUÁRIO POR USUÁRIO (filtro por email)',
      '  ⚠️ Faça backup antes de executar',
      '  ⚠️ Execute fora de horário de pico se possível'
    ],
    tips: [
      'SEMPRE use "Dry Run" primeiro para simular',
      'Resultados mostram ações que SERIAM tomadas',
      'Se poucos usuários afetados, prefira sincronizar individualmente',
      'Dashboard de auditoria mostra gravidade: Crítico, Alto, Médio',
      'Usuários órfãos NÃO conseguem fazer login',
      'Após sincronização, usuários receberão email para redefinir senha',
      'Considere gerar códigos de ativação ao invés de sincronizar',
      'Ferramenta permanece no sistema como precaução',
      'Se não houver problemas, alerta não aparecerá',
      'Página /sincronizar-ids fica acessível por precaução até validação maior'
    ],
    relatedTopics: ['user-create', 'activation-codes-overview'],
    keywords: ['sincronizar', 'ids', 'órfãos', 'autenticação', 'avançado', 'diagnóstico', 'auditoria']
  },

  {
    id: 'recover-deleted-users',
    title: 'Recuperar Usuários Deletados',
    category: 'usuarios',
    description: 'Restaure usuários que foram deletados acidentalmente do sistema, recuperando dados e vínculos.',
    prerequisites: [
      '✅ Perfil Administrador ou Administrador do Sistema',
      '✅ Existir usuários com deleted_at preenchido no banco'
    ],
    steps: [
      'Acesse "Usuários"',
      'Clique no botão "Recuperar Usuários Deletados" (ícone de histórico)',
      '',
      'VISUALIZAÇÃO:',
      '  • Tabela mostra todos os usuários deletados',
      '  • Colunas: Nome, Email, Tipo, Data de Exclusão',
      '  • Ordenado por data de exclusão (mais recentes primeiro)',
      '',
      'SELECIONAR USUÁRIOS:',
      '  • Marque checkbox dos usuários que deseja recuperar',
      '  • Ou use "Selecionar Todos" se quiser recuperar todos',
      '  • Revise antes de confirmar',
      '',
      'RECUPERAR:',
      '  • Clique em "Recuperar Selecionados"',
      '  • Confirme a ação',
      '  • Aguarde processamento',
      '  • Usuários voltarão à lista principal',
      '',
      'O QUE É RECUPERADO:',
      '  ✅ Dados do usuário (nome, email, identificador)',
      '  ✅ Perfis e permissões',
      '  ✅ Vínculos com cursos/disciplinas',
      '  ✅ Relacionamentos (responsável, bonds)',
      '  ✅ Dados de autenticação (se existirem)',
      '',
      'APÓS RECUPERAÇÃO:',
      '  • Usuário volta ao estado ativo',
      '  • Pode fazer login (se tinha auth)',
      '  • Vínculos são reativados',
      '  • Pode ser necessário reenviar senha temporária ou código de ativação'
    ],
    tips: [
      'Recuperação é SEGURA: não cria duplicatas',
      'Usuários recuperados mantêm mesmo ID do banco',
      'Se autenticação foi deletada, será necessário recriar',
      'Considere gerar código de ativação para usuário recuperado',
      'Dados relacionados (PEIs, PAEEs) são preservados',
      'Útil para desfazer exclusões acidentais',
      'Se usuário foi deletado há muito tempo, revise dados antes',
      'Operação pode ser desfeita (deletando novamente se necessário)'
    ],
    relatedTopics: ['user-create', 'activation-codes-overview'],
    keywords: ['recuperar', 'restaurar', 'deletado', 'excluído', 'desfazer', 'histórico']
  },

  {
    id: 'user-deactivate',
    title: 'Desativar ou Excluir Usuários',
    category: 'usuarios',
    description: 'Entenda a diferença entre desativar e excluir um usuário e quando usar cada opção.',
    prerequisites: [
      '✅ Perfil Administrador ou CLAI',
      '✅ Usuário não pode estar logado no momento'
    ],
    steps: [
      'Acesse "Usuários"',
      'Localize o usuário na tabela',
      'Clique no botão "Desativar" (ícone de pausa)',
      'O sistema verifica automaticamente as dependências do usuário',
      '',
      'SE USUÁRIO TEM REGISTROS EM DOCUMENTOS (PAEE, PEI, PEA, RAI):',
      '  → Apenas DESATIVAÇÃO é permitida (dados preservados)',
      '  → Dialog mostra quantos documentos estão vinculados',
      '  → Exemplo: "2 PAEEs, 1 PEI, 3 PEAs, 5 RAIs"',
      '',
      'SE USUÁRIO NÃO TEM REGISTROS EM DOCUMENTOS:',
      '  → Você pode escolher DESATIVAR ou EXCLUIR permanentemente',
      '  → Vínculos com cursos/disciplinas NÃO impedem exclusão',
      '',
      'DESATIVAÇÃO (soft delete):',
      '  • Usuário não pode mais fazer login',
      '  • Dados são preservados para histórico',
      '  • Pode ser reativado a qualquer momento',
      '  • Vínculos e perfis são mantidos',
      '',
      'EXCLUSÃO PERMANENTE (hard delete):',
      '  • Usuário é REMOVIDO do sistema',
      '  • Dados NÃO podem ser recuperados',
      '  • Só disponível para usuários SEM documentos',
      '',
      'Confirme a ação desejada no dialog'
    ],
    tips: [
      'Vínculos institucionais (cursos, disciplinas) NÃO impedem exclusão',
      'Apenas PAEE, PEI, PEA ou RAI impedem exclusão permanente',
      'Usuários desativados aparecem com badge "Inativo" na lista',
      'Use o filtro de status para ver apenas usuários inativos',
      'Desativação é reversível; exclusão permanente NÃO é'
    ],
    relatedTopics: ['user-reactivate', 'user-create', 'recover-deleted-users'],
    keywords: ['desativar', 'excluir', 'deletar', 'remover', 'inativar', 'inativo', 'dependências']
  },

  {
    id: 'user-reactivate',
    title: 'Reativar Usuários Desativados',
    category: 'usuarios',
    description: 'Como reativar um usuário que foi desativado anteriormente.',
    prerequisites: [
      '✅ Perfil Administrador ou CLAI',
      '✅ Usuário previamente desativado (não excluído permanentemente)'
    ],
    steps: [
      'Acesse "Usuários"',
      'Use o filtro "Status" e selecione "Inativos"',
      'Localize o usuário desativado na tabela',
      '  → Usuários inativos têm badge "Inativo"',
      'Clique no botão "Reativar" (ícone de play)',
      'Confirme a reativação no dialog',
      'Usuário volta a ter acesso ao sistema imediatamente'
    ],
    tips: [
      'Reativação é instantânea',
      'Usuário mantém mesmos perfis e permissões anteriores',
      'Usuário mantém mesma senha (se lembrar)',
      'Se usuário esqueceu senha, gere novo código de ativação',
      'Vínculos com cursos e disciplinas são reativados automaticamente'
    ],
    relatedTopics: ['user-deactivate', 'activation-codes-overview'],
    keywords: ['reativar', 'ativar', 'restaurar', 'voltar', 'acesso', 'inativo']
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
      'Clique em "Baixar PDF" para gerar o arquivo',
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
      'Clique em "Baixar PDF" para gerar documento completo',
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
  },

  // ============= NOVOS TUTORIAIS - AUDITORIA E CONFIGURAÇÕES =============
  {
    id: 'audit-center',
    title: 'Central de Auditoria',
    category: 'permissoes',
    description: 'Acesse logs completos de todas as alterações em permissões, perfis e grupos do sistema.',
    prerequisites: [
      '✅ Perfil Administrador Geral ou Administrador do Sistema',
      '✅ Acesso ao menu de Auditoria (/auditoria)'
    ],
    steps: [
      'Acesse "Auditoria" no menu (visível apenas para admins)',
      'Você verá 3 abas principais:',
      '',
      'ABA 1 - PERMISSÕES:',
      '  • Veja todas as alterações em grupos, perfis e permissões',
      '  • Tabela mostra: Ação, Usuário, Data/Hora, Detalhes',
      '  • Filtre por tipo de ação (criação, edição, exclusão)',
      '  • Filtre por período (últimos 7 dias, 30 dias, personalizado)',
      '',
      'ABA 2 - AÇÕES DO SISTEMA:',
      '  • Veja log de TODAS as ações em TODAS as tabelas',
      '  • Colunas: Ação, Tabela, Usuário, Email, Data, ID do Registro',
      '  • Filtre por tabela específica (users, paees, peis, etc.)',
      '  • Filtre por tipo de ação (INSERT, UPDATE, DELETE)',
      '  • Busque por email do usuário que fez a ação',
      '',
      'ABA 3 - REMOÇÕES DE DISCIPLINAS:',
      '  • Veja histórico de disciplinas removidas de PEIs',
      '  • Informações: Estudante, Curso, Disciplina, Quem removeu, Quando',
      '  • Útil para compliance e auditoria pedagógica',
      '',
      'EXPORTAÇÃO:',
      '  • Clique em "Exportar CSV" em qualquer aba',
      '  • Dados filtrados são exportados',
      '  • Use para análises externas ou arquivamento'
    ],
    tips: [
      'Apenas Administradores têm acesso à Central de Auditoria',
      'Logs são permanentes e não podem ser deletados (compliance)',
      'Use filtros para encontrar ações específicas rapidamente',
      'Data/Hora está em fuso horário local do servidor',
      'Útil para troubleshooting: "Quem alterou essa permissão?"',
      'Histórico de remoções ajuda a entender mudanças curriculares'
    ],
    relatedTopics: ['permission-diagnostics', 'permission-groups', 'permission-profiles'],
    keywords: ['auditoria', 'logs', 'histórico', 'alterações', 'compliance', 'rastreamento']
  },

  {
    id: 'permission-diagnostics',
    title: 'Diagnóstico de Permissões',
    category: 'permissoes',
    description: 'Ferramenta para testar e visualizar permissões de usuários em tempo real, identificando conflitos.',
    prerequisites: [
      '✅ Perfil Administrador do Sistema',
      '✅ Acesso ao menu de Diagnóstico (/diagnostico-permissoes)'
    ],
    steps: [
      'Acesse "Diagnóstico de Permissões" no menu',
      '',
      'SEÇÃO 1 - SELECIONAR USUÁRIO:',
      '  • Digite nome ou email na busca',
      '  • Selecione o usuário na lista',
      '  • Sistema carrega perfis, grupos e permissões',
      '',
      'SEÇÃO 2 - INFORMAÇÕES DO USUÁRIO:',
      '  • Veja badges indicando:',
      '    - Se é Admin do Sistema (verde)',
      '    - Se tem campo admin = true no banco',
      '  • Veja todos os perfis do usuário',
      '  • Veja todos os grupos que o usuário pertence',
      '',
      'SEÇÃO 3 - TESTE DE PERMISSÕES:',
      '  8 categorias principais testadas:',
      '  1️⃣ Gestão de Usuários (criar, editar, vincular)',
      '  2️⃣ PAEE/PEI (criar, visualizar, editar módulos)',
      '  3️⃣ PEA/RAI (criar, visualizar, editar)',
      '  4️⃣ Cursos e Disciplinas (criar, editar, gerenciar)',
      '  5️⃣ Autorizações (solicitar, responder)',
      '  6️⃣ Relatórios (visualizar, exportar)',
      '  7️⃣ Administração Geral (grupos, perfis, auditoria)',
      '  8️⃣ Sistema (configurações avançadas)',
      '',
      'INTERPRETAÇÃO DOS RESULTADOS:',
      '  ✅ Verde = Permissão concedida',
      '  ❌ Vermelho = Permissão negada',
      '  ⚠️ Amarelo = Parcial ou conflito',
      '',
      'AÇÕES DISPONÍVEIS:',
      '  • Clique em "Atualizar" para recarregar permissões',
      '  • Se houver problemas, vá para "Grupos de Permissão" e ajuste'
    ],
    tips: [
      'Ferramenta essencial para troubleshooting de acesso',
      'Se usuário relata "não consigo acessar X", use esta página',
      'Admin do Sistema TEM SEMPRE todas as permissões (override)',
      'Permissões são somadas: se usuário está em 2 perfis, acumula',
      'Se usuário não aparece na busca, verifique se está ativo',
      'Mudanças em perfis refletem IMEDIATAMENTE no diagnóstico'
    ],
    relatedTopics: ['permission-groups', 'permission-profiles', 'audit-center'],
    keywords: ['diagnóstico', 'permissões', 'testar', 'troubleshooting', 'acesso', 'conflitos']
  },

  {
    id: 'notifications',
    title: 'Central de Notificações',
    category: 'configuracoes',
    description: 'Gerencie e visualize todas as notificações do sistema em um só lugar.',
    prerequisites: [
      '✅ Estar logado no sistema',
      '✅ Ter notificações (criadas automaticamente pelo sistema)'
    ],
    steps: [
      'ACESSO RÁPIDO:',
      '  • Clique no ícone de sino (🔔) no topo da página',
      '  • Badge vermelho indica número de notificações não lidas',
      '  • Painel lateral abre com últimas 5 notificações',
      '',
      'ACESSO COMPLETO:',
      '  • Clique em "Ver todas" no painel do sino OU',
      '  • Navegue para /notifications manualmente',
      '',
      'TIPOS DE NOTIFICAÇÕES:',
      '  • 📝 Comentário: alguém comentou em documento que você tem acesso',
      '  • ⏰ Prazo: alerta de PEI/PEA/RAI próximo do vencimento',
      '  • ✅ Autorização: solicitação de autorização de PAEE',
      '  • 📚 Disciplina: atribuição ou remoção de disciplina',
      '  • 👤 Usuário: criação, ativação ou mudança de perfil',
      '  • 🎓 Curso: mudanças em cursos/períodos',
      '',
      'AÇÕES DISPONÍVEIS:',
      '  • Marcar como lida: clique na notificação',
      '  • Marcar todas como lidas: botão no topo',
      '  • Acessar documento: clique no título da notificação',
      '  • Filtrar: use filtros por tipo ou status (lida/não lida)',
      '',
      'NAVEGAÇÃO:',
      '  • Notificações são ordenadas por mais recente',
      '  • Não lidas aparecem em destaque',
      '  • Paginação na parte inferior (10 por página)'
    ],
    tips: [
      'Notificações são criadas automaticamente pelo sistema',
      'Badge no sino atualiza em tempo real',
      'Clicar na notificação te leva direto ao documento/página relacionada',
      'Configure quais notificações receber em Configurações > Notificações',
      'Notificações não lidas aparecem em negrito'
    ],
    relatedTopics: ['settings', 'dashboard-overview'],
    keywords: ['notificações', 'sino', 'alertas', 'avisos', 'mensagens']
  },

  {
    id: 'profile',
    title: 'Visualizar e Editar Perfil',
    category: 'configuracoes',
    description: 'Veja e atualize suas informações pessoais, foto de perfil e dados de contato.',
    prerequisites: [
      '✅ Estar logado no sistema'
    ],
    steps: [
      'ACESSAR PERFIL:',
      '  • Clique no ícone de usuário no topo da página OU',
      '  • Navegue para "Configurações" > aba "Perfil" OU',
      '  • Acesse /perfil diretamente',
      '',
      'INFORMAÇÕES EXIBIDAS:',
      '  • Foto de perfil (avatar)',
      '  • Nome completo',
      '  • Email',
      '  • CPF/Identificador',
      '  • Tipo de usuário (Estudante, Docente, etc.)',
      '  • Data de nascimento',
      '  • Grupos que você pertence',
      '  • Perfis de permissão',
      '',
      'EDITAR PERFIL:',
      '  • Clique em "Editar Perfil"',
      '  • Atualize campos permitidos:',
      '    - Foto (upload de imagem)',
      '    - Telefone',
      '    - Endereço',
      '  • Campos bloqueados (só admin pode alterar):',
      '    - Nome, Email, CPF, Tipo, Data de Nascimento',
      '  • Clique em "Salvar Alterações"',
      '',
      'TROCAR SENHA:',
      '  • Na aba "Conta" de Configurações',
      '  • Digite senha atual',
      '  • Digite nova senha (2x)',
      '  • Clique em "Alterar Senha"'
    ],
    tips: [
      'Foto de perfil aceita JPG, PNG e GIF (máx 2MB)',
      'Email é usado para login - não pode ser duplicado',
      'Se precisar alterar dados bloqueados, contate um administrador',
      'Mantenha telefone atualizado para contatos importantes',
      'Senha deve ter no mínimo 8 caracteres'
    ],
    relatedTopics: ['settings', 'notifications'],
    keywords: ['perfil', 'editar', 'foto', 'dados pessoais', 'senha', 'avatar']
  },

  {
    id: 'user-disciplines',
    title: 'Gerenciar Disciplinas de Usuários (Estudantes PAEE)',
    category: 'usuarios',
    description: 'Adicione ou remova disciplinas vinculadas a estudantes PAEE diretamente na página de usuários.',
    prerequisites: [
      '✅ Perfil Coordenador, CLAI ou Administrador',
      '✅ Estudante PAEE cadastrado',
      '✅ PEI criado para o estudante',
      '✅ Disciplinas cadastradas e vinculadas ao curso/período do PEI'
    ],
    steps: [
      'Acesse "Usuários"',
      'Localize o estudante PAEE',
      'Clique em "Editar" (ícone de lápis)',
      '',
      'ABA "DISCIPLINAS":',
      '  • Veja lista de disciplinas já vinculadas ao estudante',
      '  • Para cada disciplina, veja:',
      '    - Nome da disciplina',
      '    - Papel (Titular ou Substituto)',
      '    - Status (Ativo/Inativo)',
      '    - Botão de remover (🗑️)',
      '',
      'ADICIONAR DISCIPLINA:',
      '  • Clique em "Adicionar Disciplina"',
      '  • Selecione a disciplina na lista (filtradas pelo curso/período do PEI)',
      '  • Escolha o papel:',
      '    - Titular: disciplina regular do curso',
      '    - Substituto: disciplina temporária ou de reforço',
      '  • Clique em "Adicionar"',
      '  • Sistema cria PEA automaticamente',
      '',
      'REMOVER DISCIPLINA:',
      '  • Clique no ícone de lixeira (🗑️)',
      '  • Confirme a remoção',
      '  • ⚠️ Só pode remover se não houver PEA/RAI preenchido',
      '  • Remoção é registrada no log de auditoria',
      '',
      'VALIDAÇÕES:',
      '  • Apenas usuários DOCENTES podem ter disciplinas atribuídas',
      '  • Sistema verifica automaticamente se usuário tem vínculo ativo como docente',
      '  • Se usuário não for docente, botão "Adicionar" fica desabilitado'
    ],
    tips: [
      'Disciplinas só aparecem se estiverem no curso/período do PEI do estudante',
      'Ao adicionar disciplina, PEA é criado automaticamente',
      'Docente atribuído recebe notificação',
      'Se precisar trocar professor, remova disciplina e adicione novamente com outro docente',
      'Remoções ficam registradas em Auditoria > Remoções de Disciplinas',
      'Para remover disciplina com PEA/RAI já criado, contate CLAI ou Admin',
      'Sistema impede duplicatas: mesma disciplina não pode ser adicionada 2x'
    ],
    relatedTopics: ['pea-create', 'discipline-teachers', 'user-create', 'audit-center'],
    keywords: ['disciplinas', 'estudante', 'paee', 'adicionar', 'remover', 'docente', 'pea']
  },

  {
    id: 'my-disciplines',
    title: 'Minhas Disciplinas (Docentes)',
    category: 'cursos',
    description: 'Visualize suas disciplinas e os estudantes PAEE vinculados a cada uma.',
    prerequisites: [
      '✅ Perfil Docente',
      '✅ Estar vinculado como docente em pelo menos uma disciplina'
    ],
    steps: [
      'Acesse "Disciplinas" no menu',
      '',
      'VISÃO GERAL:',
      '  • Lista todas as disciplinas onde você é docente',
      '  • Mostra quantidade de estudantes PAEE em cada disciplina',
      '  • Filtros por busca e status',
      '',
      'AÇÕES POR DISCIPLINA:',
      '  • Ver detalhes: clique na disciplina',
      '  • Ver estudantes PAEE: clique em "Estudantes PAEE"',
      '  • Acessar PEA/RAI: clique no estudante para ir ao documento',
      '',
      'GERENCIAR ESTUDANTES PAEE:',
      '  • Veja lista de estudantes PAEE matriculados',
      '  • Clique no estudante para acessar PEA',
      '  • Ícone de documento indica se PEA está preenchido'
    ],
    tips: [
      'Disciplinas aparecem apenas se você for docente titular ou substituto',
      'Estudantes PAEE são vinculados pelo Coordenador ou CLAI',
      'Você pode editar apenas PEAs das suas disciplinas',
      'Use a busca para encontrar disciplinas específicas'
    ],
    relatedTopics: ['pea-create', 'rai-create', 'discipline-teachers'],
    keywords: ['disciplinas', 'docente', 'professor', 'estudantes', 'paee', 'pea']
  }
];

export const glossary = [
  {
    term: 'Desativação de Usuário',
    definition: 'Processo de tornar um usuário inativo no sistema, impedindo seu login mas preservando todos os dados e histórico. Pode ser revertido a qualquer momento através da reativação. Usuários com documentos (PAEE, PEI, PEA, RAI) vinculados só podem ser desativados, nunca excluídos permanentemente.'
  },
  {
    term: 'Exclusão Permanente',
    definition: 'Remoção definitiva de um usuário do sistema. Só é permitida para usuários que não possuem nenhum documento (PAEE, PEI, PEA, RAI) vinculado. Vínculos institucionais (cursos, disciplinas, perfis) não impedem a exclusão. Ação irreversível.'
  },
  {
    term: 'Código de Ativação',
    definition: 'Código gerado pelo sistema para que o usuário ative sua conta e defina sua própria senha. Válido por 7 dias e pode ser usado apenas uma vez.'
  },
  {
    term: 'CLAI',
    definition: 'Coordenação Local de Acessibilidade e Inclusão. Setor responsável pelo atendimento educacional especializado e acompanhamento dos estudantes PAEE.'
  },
  {
    term: 'PAEE',
    definition: 'Plano de Atendimento Educacional Especializado. Cadastro inicial do estudante que necessita de atendimento especializado, contendo dados pessoais e necessidades específicas.'
  },
  {
    term: 'PEA',
    definition: 'Plano de Ensino Adaptado. Documento criado pelo professor para adaptar o ensino de uma disciplina às necessidades específicas do estudante PAEE.'
  },
  {
    term: 'PEI',
    definition: 'Plano Educacional Individualizado. Documento que estabelece objetivos e estratégias pedagógicas para o estudante PAEE ao longo do período letivo.'
  },
  {
    term: 'RAI',
    definition: 'Relatório de Acompanhamento Individualizado. Documento que registra o progresso e desenvolvimento do estudante em cada disciplina ao longo do tempo.'
  },
  {
    term: 'Sincronização de IDs',
    definition: 'Ferramenta avançada para corrigir problemas de login de usuários. Deve ser usada apenas por administradores do sistema em situações críticas.'
  },
  {
    term: 'Usuários Órfãos',
    definition: 'Usuários cadastrados no sistema que não conseguem fazer login. Problema pode ser resolvido gerando códigos de ativação ou usando a ferramenta de sincronização.'
  },
  {
    term: 'Periodicidade de Avaliação',
    definition: 'Intervalo de tempo definido para revisão de documentos (PEI, PEA ou RAI). Pode ser mensal, bimestral, trimestral, semestral ou anual.'
  },
  {
    term: 'Demandas',
    definition: 'Página do sistema que exibe alertas de prazos para PEIs, PEAs e RAIs, permitindo acompanhamento e gestão de documentos pendentes.'
  },
  {
    term: 'Visualização Consolidada',
    definition: 'Visualização de todos os documentos de um estudante (PAEE, PEI, PEAs e RAIs) em uma única página, com opção de exportação em PDF.'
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
  },
  {
    term: 'Central de Auditoria',
    definition: 'Página do sistema que registra todas as alterações em permissões, perfis e grupos. Mostra quem fez o quê e quando, sendo essencial para compliance e troubleshooting. Acessível apenas para Administradores.'
  },
  {
    term: 'Diagnóstico de Permissões',
    definition: 'Ferramenta para administradores testarem e visualizarem permissões de usuários em tempo real, identificando conflitos e problemas de acesso. Útil para troubleshooting de "usuário não consegue acessar X".'
  },
  {
    term: 'Notificações do Sistema',
    definition: 'Avisos automáticos enviados aos usuários sobre eventos importantes (prazos, novas atribuições, autorizações, comentários). Acessíveis pelo sino (🔔) no topo da página ou em /notifications.'
  },
  {
    term: 'Hash de Código de Ativação',
    definition: 'Versão criptografada do código de ativação armazenada no banco de dados. Por segurança, o sistema não armazena o código original - apenas seu hash. Se o usuário perder o código, um novo deve ser gerado.'
  }
];