export interface SystemFlow {
  id: string;
  title: string;
  description: string;
  category: string;
  mermaidCode: string;
  relatedTopics?: string[];
  legend?: string[];
  example?: {
    title: string;
    description: string;
    steps: string[];
  };
}

export const systemFlows: SystemFlow[] = [
  {
    id: 'pei-periodicity-flow',
    title: 'Criação de PEI com Periodicidade e Alertas',
    description: 'Fluxo detalhado de como a periodicidade do PEI define prazos e gera alertas automáticos',
    category: 'Gestão de Estudantes',
    mermaidCode: `graph TD
    A[Criar PEI] --> B[Definir Coordenador]
    B --> C[Selecionar Curso e Período]
    C --> D{Definir Periodicidade?}
    D -->|Sim| E[Escolher: mensal, bimestral, trimestral, semestral, anual]
    D -->|Não| F[PEI sem prazos - Não aparece em Demandas]
    E --> G[Definir Dias de Aviso Antecipado - padrão: 7 dias]
    G --> H[Sistema Calcula Automaticamente próxima_avaliacao_em]
    H --> I[Trigger criar_alerta_pei dispara]
    I --> J[Alerta criado em deadline_alerts]
    J --> K[PEI aparece em página Demandas]
    K --> L[Preencher 5 Módulos do PEI - Módulos 7 a 11]
    L --> M[Adicionar Disciplinas ao PEI]
    M --> N[PEAs criados automaticamente para cada disciplina]
    N --> O{PEA define periodicidade?}
    O -->|Sim| P[Periodicidade PEA ≤ Periodicidade PEI]
    O -->|Não| Q[PEA sem prazo - Não aparece em Demandas]
    P --> R[PEA aparece em Demandas]
    Q --> S[PEA pode ser preenchido sem prazo]
    R --> T[Professor preenche PEA]
    S --> T
    T --> U[PEA marcado como Concluído]
    U --> V[RAI criado automaticamente]
    V --> W[RAI herda periodicidade do PEA]
    W --> X{PEA tinha periodicidade?}
    X -->|Sim| Y[RAI aparece em Demandas com prazo]
    X -->|Não| Z[RAI sem prazo - Não aparece em Demandas]`,
    legend: [
      'Periodicidade é OPCIONAL mas recomendada para controle de prazos',
      'PEI define o prazo MÁXIMO - PEAs e RAIs devem ter prazos menores ou iguais',
      'Triggers do banco calculam prazos automaticamente',
      'Apenas documentos com periodicidade aparecem na página "Demandas"',
      'RAI herda EXATAMENTE a periodicidade do PEA (sem fallback)'
    ],
    relatedTopics: ['pei-create', 'pea-create', 'rai-create', 'deadline-alerts'],
    example: {
      title: 'Exemplo Prático de Hierarquia de Periodicidade',
      description: 'Como funciona a regra PEI ≥ PEA ≥ RAI na prática',
      steps: [
        '1. CLAI cria PEI com periodicidade SEMESTRAL (6 meses) e próxima avaliação em 31/12/2025',
        '2. PEI aparece em "Demandas" com alerta: "Vence em 180 dias"',
        '3. Coordenador adiciona 3 disciplinas ao PEI: Matemática, Português e História',
        '4. Professor de Matemática define PEA como MENSAL → Prazo: 31/01/2025',
        '5. Professor de Português define PEA como BIMESTRAL → Prazo: 28/02/2025',
        '6. Professor de História NÃO define periodicidade → Sem prazo',
        '7. Apenas PEAs de Matemática e Português aparecem em "Demandas"',
        '8. Ao concluir PEA de Matemática, RAI herda periodicidade MENSAL → Prazo: 28/02/2025',
        '9. Ao concluir PEA de História (sem periodicidade), RAI não tem prazo e não aparece em "Demandas"'
      ]
    }
  },
  {
    id: 'demands-monitoring-flow',
    title: 'Monitoramento de Demandas (Página Demandas)',
    description: 'Como funciona o sistema de alertas e acompanhamento de prazos',
    category: 'Acompanhamento',
    mermaidCode: `graph TD
    A[Documento criado com periodicidade] --> B{Tipo de Documento?}
    B -->|PEI| C[Trigger criar_alerta_pei]
    B -->|PEA| D[Trigger criar_alerta_pea]
    B -->|RAI| E[Trigger criar_alerta_rai]
    C --> F[Calcular prazo: calcular_proxima_data periodicidade]
    D --> F
    E --> F
    F --> G[Inserir em deadline_alerts]
    G --> H[Calcular dias_ate_vencimento]
    H --> I[Alertar responsável dias_aviso_antecipado antes]
    I --> J[Usuário acessa página Demandas]
    J --> K{Perfil do Usuário?}
    K -->|Coordenador| L[Ver TODOS alertas do curso]
    K -->|Professor| M[Ver apenas suas disciplinas PEAs e RAIs]
    K -->|CLAI/Admin| N[Ver TODOS alertas do sistema]
    L --> O[Filtrar por tipo, status, prazo]
    M --> O
    N --> O
    O --> P[Clicar em alerta]
    P --> Q[Navegar direto ao documento]
    Q --> R[Preencher/Atualizar documento]
    R --> S{Documento concluído?}
    S -->|Sim| T[Alerta removido ou recalculado]
    S -->|Não| U[Alerta permanece ativo]
    T --> V[Novo ciclo pode iniciar - próxima periodicidade]`,
    legend: [
      'Cores dos alertas: Vermelho (vencido/urgente), Amarelo (prazo razoável), Verde (prazo confortável)',
      'Sistema envia notificações automáticas quando faltam X dias para vencimento',
      'Coordenadores têm visão geral de TODO o curso',
      'Professores veem apenas suas responsabilidades diretas',
      'Filtros permitem priorizar documentos mais urgentes'
    ],
    relatedTopics: ['deadline-alerts', 'pei-create', 'pea-create', 'rai-create'],
    example: {
      title: 'Cenário Real de Monitoramento',
      description: 'Como um coordenador usa a página Demandas no dia a dia',
      steps: [
        '1. Coordenador acessa "Demandas" toda segunda-feira',
        '2. Vê 15 alertas: 3 PEIs, 8 PEAs e 4 RAIs',
        '3. Filtra por "Vence esta semana" → 2 PEAs aparecem em vermelho',
        '4. Clica no PEA de "João Silva - Matemática"',
        '5. Vê que professor ainda não preencheu módulo',
        '6. Adiciona comentário: "Professor, faltam 3 dias para vencimento"',
        '7. Professor recebe notificação do comentário',
        '8. Professor preenche e conclui PEA',
        '9. RAI é criado automaticamente com novo prazo',
        '10. Alerta do PEA desaparece, novo alerta do RAI surge na lista'
      ]
    }
  },
  {
    id: 'periodicity-hierarchy-flow',
    title: 'Hierarquia de Periodicidade (PEI → PEA → RAI)',
    description: 'Regras de validação e herança de periodicidades entre documentos',
    category: 'Gestão de Estudantes',
    mermaidCode: `graph TD
    A[PEI criado com periodicidade X] --> B{Validar Periodicidade}
    B -->|Mensal: 1 mês| C[próxima_avaliacao_em = hoje + 1 mês]
    B -->|Bimestral: 2 meses| D[próxima_avaliacao_em = hoje + 2 meses]
    B -->|Trimestral: 3 meses| E[próxima_avaliacao_em = hoje + 3 meses]
    B -->|Semestral: 6 meses| F[próxima_avaliacao_em = hoje + 6 meses]
    B -->|Anual: 12 meses| G[próxima_avaliacao_em = hoje + 12 meses]
    C --> H[PEI salvo no banco]
    D --> H
    E --> H
    F --> H
    G --> H
    H --> I[Professor cria PEA]
    I --> J{PEA define periodicidade?}
    J -->|Não| K[PEA sem prazo - Válido]
    J -->|Sim| L[Validar: Periodicidade PEA ≤ Periodicidade PEI]
    L --> M{Validação passa?}
    M -->|Sim| N[PEA salvo - prazo_conclusao calculado]
    M -->|Não| O[ERRO: Periodicidade PEA maior que PEI - Rejeitar]
    N --> P[Professor conclui PEA]
    K --> P
    P --> Q[auto_create_rai trigger dispara]
    Q --> R[RAI criado]
    R --> S{PEA tinha periodicidade?}
    S -->|Sim| T[RAI herda periodicidade do PEA - prazo_conclusao calculado]
    S -->|Não| U[RAI sem periodicidade e sem prazo]
    T --> V[RAI aparece em Demandas]
    U --> W[RAI não aparece em Demandas]`,
    legend: [
      'Regra fundamental: Periodicidade PEI ≥ Periodicidade PEA ≥ Periodicidade RAI',
      'PEA pode NÃO ter periodicidade (opcional)',
      'RAI SEMPRE herda periodicidade do PEA (sem alterações)',
      'Triggers SQL validam hierarquia automaticamente',
      'Documentos sem periodicidade são válidos mas não geram alertas'
    ],
    relatedTopics: ['pei-create', 'pea-create', 'rai-create', 'deadline-alerts'],
    example: {
      title: 'Exemplos de Validação',
      description: 'Casos válidos e inválidos de periodicidade',
      steps: [
        '✅ VÁLIDO: PEI semestral (6m) → PEA bimestral (2m) → RAI bimestral (2m)',
        '✅ VÁLIDO: PEI anual (12m) → PEA semestral (6m) → RAI semestral (6m)',
        '✅ VÁLIDO: PEI trimestral (3m) → PEA mensal (1m) → RAI mensal (1m)',
        '✅ VÁLIDO: PEI semestral (6m) → PEA sem periodicidade → RAI sem periodicidade',
        '❌ INVÁLIDO: PEI bimestral (2m) → PEA semestral (6m) - ERRO: PEA > PEI',
        '❌ INVÁLIDO: PEI mensal (1m) → PEA trimestral (3m) - ERRO: PEA > PEI',
        'ℹ️ Exemplo prático: PEI semestral permite PEAs mensais, bimestrais, trimestrais ou semestrais',
        'ℹ️ RAI SEMPRE copia a periodicidade do PEA - sem validação adicional'
      ]
    }
  },
  {
    id: 'comments-collaboration-flow',
    title: 'Sistema de Comentários e Colaboração',
    description: 'Como funciona a comunicação entre usuários através de comentários em documentos',
    category: 'Colaboração e Comunicação',
    mermaidCode: `graph TD
    A[Usuário acessa documento PEI/PEA/RAI/PAEE] --> B[Visualiza seção de comentários]
    B --> C[Clica em Adicionar Comentário]
    C --> D[Digita mensagem]
    D --> E[Opcional: Anexar arquivo]
    E --> F[Salvar comentário]
    F --> G[Comentário inserido em document_comments]
    G --> H[Trigger notify_comment_added dispara]
    H --> I{Tipo de documento?}
    I -->|PAEE| J[Notificar: coordenadores + professores de PEIs vinculados]
    I -->|PEI| K[Notificar: coordenador + professores de todas disciplinas]
    I -->|PEA| L[Notificar: professor da disciplina + coordenador do PEI]
    I -->|RAI| M[Notificar: professor da disciplina + coordenador do PEI]
    J --> N[Criar notificação para cada usuário relevante]
    K --> N
    L --> N
    M --> N
    N --> O[Usuário recebe notificação no sino]
    O --> P[Clica na notificação]
    P --> Q[Navega direto ao documento com comentário]
    Q --> R[Visualiza comentário e pode responder]
    R --> S[Ciclo de colaboração continua]`,
    legend: [
      'Comentários ficam permanentemente anexados ao documento',
      'Todos os envolvidos no documento recebem notificações',
      'Histórico de comentários permite rastreabilidade',
      'Arquivos podem ser anexados aos comentários',
      'Comentários são visíveis para todos com acesso ao documento'
    ],
    relatedTopics: ['paee-create', 'pei-create', 'pea-create', 'rai-create'],
    example: {
      title: 'Fluxo de Colaboração Real',
      description: 'Como professores e coordenadores colaboram via comentários',
      steps: [
        '1. Coordenador revisa PEA de Matemática do estudante João',
        '2. Adiciona comentário: "Professor, sugiro incluir atividades com material concreto"',
        '3. Professor recebe notificação no sino',
        '4. Professor acessa PEA via notificação',
        '5. Lê comentário do coordenador',
        '6. Responde: "Excelente sugestão! Vou incluir atividades com blocos lógicos"',
        '7. Coordenador recebe notificação da resposta',
        '8. Professor atualiza módulo do PEA com novas estratégias',
        '9. Adiciona comentário final: "Atividades adicionadas. Disponível para revisão"',
        '10. Coordenador recebe notificação e aprova alterações'
      ]
    }
  },
  {
    id: "paee-pei-pea-rai-flow",
    title: "Fluxo Completo: PAEE → PEI → PEA → RAI",
    description: "Visão completa do processo desde a criação do PAEE até os relatórios de acompanhamento",
    category: "Gestão de Estudantes",
    mermaidCode: `graph LR
    A[👤 Estudante NEE] --> B[✅ Criar PAEE]
    B --> C{🔑 Autorizar}
    C -->|Sim| D[✅ Autorizado]
    C -->|Não| E[❌ Negado]
    D --> F[📝 Criar PEI]
    F --> G[📄 Criar PEAs]
    G --> H[📊 Criar RAIs]
    H --> I{🔄 Ajustes?}
    I -->|Sim| G
    I -->|Não| H
    
    style A fill:#e3f2fd,stroke:#1976d2,stroke-width:2px
    style D fill:#c8e6c9,stroke:#388e3c,stroke-width:2px
    style E fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px
    style F fill:#fff9c4,stroke:#f57c00,stroke-width:2px
    style G fill:#ffe0b2,stroke:#e65100,stroke-width:2px
    style H fill:#f8bbd0,stroke:#c2185b,stroke-width:2px`,
    relatedTopics: ["paee-create", "pei-create", "pea-create", "rai-create"],
    legend: [
      'Início do processo',
      'Autorizado',
      'Negado',
      'PEI - Plano Individual',
      'PEA - Plano de Disciplina',
      'RAI - Relatório de Acompanhamento'
    ],
    example: {
      title: "Exemplo Prático: Maria (Ensino Médio)",
      description: "Veja como funciona na prática para uma estudante com deficiência auditiva",
      steps: [
        "Maria é cadastrada no sistema e a CLAI cria um PAEE para ela",
        "Como tem 16 anos, o responsável de Maria autoriza o PAEE",
        "Coordenador cria um PEI para Maria no 1º ano do Ensino Médio com periodicidade bimestral",
        "PEAs são criados automaticamente para Matemática, Português, História, etc.",
        "Cada professor preenche as adaptações específicas da sua disciplina",
        "A cada 2 meses (periodicidade bimestral), professores criam RAIs documentando o progresso"
      ]
    }
  },
  {
    id: "paee-authorization-flow",
    title: "Fluxo de Autorização de PAEE",
    description: "Processo detalhado de autorização incluindo re-autorização aos 18 anos",
    category: "Autorização e Permissões",
    mermaidCode: `graph TD
    A[👤 Criar PAEE] --> B{📅 Idade?}
    B -->|< 18| C[📧 Responsável]
    B -->|≥ 18| D[📧 Estudante]
    C & D --> E{💬 Resposta?}
    E -->|Autoriza| F[✅ Autorizado]
    E -->|Nega| G[❌ Negado]
    E -->|Sem resposta| H[⏳ Pendente]
    F --> I{🎂 18 anos?}
    I -->|Não| J[✅ Válido]
    I -->|Sim| K[⚠️ RE-AUTORIZAÇÃO]
    K --> L{💬 Estudante?}
    L -->|Sim| M[✅ Ativo]
    L -->|Não| N[🛑 Encerrar]
    
    style F fill:#c8e6c9,stroke:#388e3c,stroke-width:3px
    style G fill:#ffcdd2,stroke:#d32f2f,stroke-width:3px
    style H fill:#fff9c4,stroke:#f57c00,stroke-width:2px
    style K fill:#ffab91,stroke:#e64a19,stroke-width:3px
    style M fill:#c8e6c9,stroke:#388e3c,stroke-width:3px
    style N fill:#ffcdd2,stroke:#d32f2f,stroke-width:3px`,
    relatedTopics: ["paee-authorization", "paee-create"],
    legend: [
      'Autorizado/Ativo',
      'Negado/Encerrado',
      'Pendente de resposta',
      'Requer ação urgente'
    ],
    example: {
      title: "Exemplo: João completa 18 anos",
      description: "O que acontece quando um estudante atinge a maioridade",
      steps: [
        "João tinha PAEE autorizado pelo responsável desde os 15 anos",
        "No dia em que João completa 18 anos, o sistema detecta automaticamente",
        "Sistema envia notificação para João informando sobre a necessidade de re-autorização",
        "João deve acessar o sistema e autorizar (ou negar) seu próprio PAEE",
        "Se João autorizar: PAEE continua ativo normalmente",
        "Se João negar ou não responder: coordenador deve conversar com João e, se necessário, encerrar o PAEE"
      ]
    }
  },
  {
    id: "permission-groups-flow",
    title: "Fluxo de Permissões e Grupos",
    description: "Como funcionam os grupos de permissão e perfis de acesso no sistema",
    category: "Autorização e Permissões",
    mermaidCode: `graph TD
    A[👨‍💼 Criar Grupo] --> B[🏢 Ex: Campus]
    B --> C[⚙️ 5 Perfis Padrão]
    C --> P1[👨‍💼 Admin]
    C --> P2[👩‍⚕️ CLAI]
    C --> P3[👨‍🏫 Coordenadores]
    C --> P4[👨‍🎓 Estudantes]
    C --> P5[👩‍🏫 Professores]
    P1 --> A1[🔓 Acesso total]
    P2 --> A2[📋 Gestão PAEEs]
    P3 --> A3[📚 Gestão cursos]
    P4 --> A4[👁️ Ver próprios]
    P5 --> A5[✏️ PEAs/RAIs]
    D[⭐ Admin Geral] --> E[🌍 Acesso GLOBAL]
    
    style P1 fill:#e1bee7,stroke:#7b1fa2,stroke-width:2px
    style P2 fill:#c5e1a5,stroke:#558b2f,stroke-width:2px
    style P3 fill:#90caf9,stroke:#1976d2,stroke-width:2px
    style P4 fill:#ffecb3,stroke:#f57c00,stroke-width:2px
    style P5 fill:#ffccbc,stroke:#e64a19,stroke-width:2px
    style D fill:#ef9a9a,stroke:#c62828,stroke-width:3px`,
    relatedTopics: ["permission-groups", "permission-profiles"],
    legend: [
      'Administradores',
      'CLAI',
      'Coordenadores',
      'Estudantes',
      'Professores',
      'Administração Geral'
    ],
    example: {
      title: "Exemplo: Estrutura do Campus Porto Alegre",
      description: "Como organizar permissões em um campus",
      steps: [
        "Admin cria grupo 'Campus Porto Alegre'",
        "Sistema cria automaticamente os 5 perfis (Admin, CLAI, Coordenadores, Estudantes, Professores)",
        "Admin adiciona Ana ao perfil CLAI - ela pode criar PAEEs de qualquer estudante do campus",
        "Admin adiciona Bruno ao perfil Coordenadores e atribui coordenação do curso de Informática",
        "Bruno só vê e gerencia PEIs do curso de Informática",
        "Admin adiciona professores ao perfil Professores e vincula cada um às suas disciplinas"
      ]
    }
  },
  {
    id: "course-management-flow",
    title: "Fluxo de Gestão de Cursos",
    description: "Processo de criação e gerenciamento da estrutura de cursos e disciplinas",
    category: "Gestão Administrativa",
    mermaidCode: `graph TD
    A[➕ Criar Curso] --> B[📝 Dados básicos]
    B --> C[👤 Coordenador]
    C --> D[📅 Adicionar Anos]
    D --> E[📆 Semestres]
    E --> F[📖 Disciplinas]
    F --> G[➕ Adicionar Docente]
    G --> H{📌 Tipo?}
    H -->|Titular| I[👨‍🏫 Titular]
    H -->|Substituto| J[👨‍🏫 Substituto]
    I & J --> K{✅ Tem ativo?}
    K -->|Sim| L[✅ Pronto]
    K -->|Não| M[⚠️ Adicionar]
    
    style A fill:#e1f5fe,stroke:#0277bd,stroke-width:2px
    style C fill:#fff9c4,stroke:#f57c00,stroke-width:2px
    style L fill:#c8e6c9,stroke:#388e3c,stroke-width:3px
    style M fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px`,
    relatedTopics: ["course-create", "discipline-teachers"],
    legend: [
      'Início: Criação de curso',
      'Configuração importante',
      'Configuração completa',
      'Ação necessária'
    ],
    example: {
      title: "Exemplo: Curso de Informática",
      description: "Como estruturar um curso completo",
      steps: [
        "Coordenador cria curso 'Técnico em Informática' vinculado ao Campus Porto Alegre",
        "Define Bruno como coordenador do curso",
        "Adiciona anos: 1º Ano, 2º Ano, 3º Ano",
        "No 1º Ano, adiciona semestres: 1º Semestre e 2º Semestre",
        "No 1º Semestre, adiciona disciplinas: Algoritmos, Banco de Dados, Redes",
        "Em Algoritmos, adiciona Professor Carlos como Titular (ativo) e Professora Diana como Substituta (inativa)",
        "Agora Algoritmos pode ter PEAs criados (pois tem pelo menos 1 docente ativo)"
      ]
    }
  },
  {
    id: "deadline-alerts-flow",
    title: "Fluxo de Alertas e Prazos",
    description: "Como o sistema calcula e notifica sobre prazos de PEIs e RAIs",
    category: "Acompanhamento",
    mermaidCode: `graph TD
    A[📝 PEI criado] --> B{⏰ Periodicidade?}
    B -->|Mensal| C[30d]
    B -->|Bimestral| D[60d]
    B -->|Trimestral| E[90d]
    B -->|Semestral| F[180d]
    B -->|Anual| G[365d]
    C & D & E & F & G --> H[🔍 Monitor]
    H --> I{📊 Dias restantes?}
    I -->|> 7| J[✅ Sem alerta]
    I -->|3-7| K[⚠️ PRÓXIMO]
    I -->|0-2| L[🔴 URGENTE]
    I -->|Vencido| M[🔴 VENCIDO]
    K & L & M --> P[📱 Demandas]
    N[📋 RAI criado] --> O[♻️ Reset]
    O --> H
    
    style K fill:#fff9c4,stroke:#f57c00,stroke-width:3px
    style L fill:#ffab91,stroke:#e64a19,stroke-width:3px
    style M fill:#ffcdd2,stroke:#d32f2f,stroke-width:3px
    style P fill:#e1f5fe,stroke:#0277bd,stroke-width:2px`,
    relatedTopics: ["deadline-alerts", "pei-create", "rai-create"],
    legend: [
      'Alerta amarelo (3-7 dias)',
      'Alerta vermelho urgente (0-2 dias)',
      'Alerta vermelho vencido',
      'Onde visualizar alertas'
    ],
    example: {
      title: "Exemplo: PEI Bimestral de Maria",
      description: "Como funcionam os alertas de prazo na prática",
      steps: [
        "PEI de Maria é criado dia 01/03 com periodicidade BIMESTRAL (60 dias)",
        "Prazo para criar RAI: 30/04",
        "Até 23/04 (7+ dias antes): sem alerta, tudo tranquilo",
        "De 24/04 a 27/04 (3-7 dias): alerta AMARELO aparece para os professores",
        "De 28/04 a 30/04 (0-2 dias): alerta VERMELHO urgente",
        "A partir de 01/05: alerta VERMELHO vencido",
        "Quando professor cria o RAI: contador reseta e próximo prazo será 29/06 (mais 60 dias)"
      ]
    }
  },
  {
    id: "user-view-permissions-flow",
    title: "O que Cada Perfil Pode Fazer",
    description: "Resumo visual das permissões de visualização e ação por tipo de usuário",
    category: "Acompanhamento",
    mermaidCode: `graph TD
    A[🔐 Login] --> B{👤 Perfil?}
    B -->|Admin Geral| C[⭐ GLOBAL]
    B -->|Admin Grupo| D[🏢 GRUPO]
    B -->|CLAI| E[📋 PAEEs]
    B -->|Coordenador| F[📚 CURSO]
    B -->|Professor| G[✏️ PEAs/RAIs]
    B -->|Estudante ≥18| H[👁️ Completo]
    B -->|Estudante <18| I[👁️ Limitado]
    B -->|Responsável| J[👁️ Ver menor]
    C --> C1[🌍 Todos]
    D --> D1[👥 Grupo]
    E --> E1[➕ Criar]
    F --> F1[📝 PEIs]
    G --> G1[📄 Disciplinas]
    H --> H1[✅ Autorizar]
    I --> I1[📋 Alguns campos]
    J --> J1[✅ Autorizar]
    
    style C fill:#e1bee7,stroke:#7b1fa2,stroke-width:3px
    style D fill:#ce93d8,stroke:#6a1b9a,stroke-width:2px
    style E fill:#c5e1a5,stroke:#558b2f,stroke-width:2px
    style F fill:#90caf9,stroke:#1976d2,stroke-width:2px
    style G fill:#ffccbc,stroke:#e64a19,stroke-width:2px
    style H fill:#ffecb3,stroke:#f57c00,stroke-width:2px
    style I fill:#fff9c4,stroke:#fbc02d,stroke-width:2px
    style J fill:#a5d6a7,stroke:#388e3c,stroke-width:2px`,
    relatedTopics: ["permission-groups", "permission-profiles", "paee-authorization"],
    legend: [
      'Admin Geral (acesso total)',
      'Admin de Grupo',
      'CLAI',
      'Coordenador',
      'Professor',
      'Estudante ≥18 anos',
      'Estudante <18 anos',
      'Responsável'
    ],
    example: {
      title: "Exemplo: Professora Carolina",
      description: "O que Carolina pode fazer como professora de Matemática",
      steps: [
        "Carolina faz login e é reconhecida como 'Professora'",
        "Vê no menu apenas: Dashboard, Disciplinas, PAEEs, Demandas",
        "Em Disciplinas, vê apenas 'Matemática I' e 'Matemática II' (que ela leciona)",
        "Ao abrir 'Matemática I', vê lista de estudantes com PAEE da turma",
        "Pode criar e editar PEAs para cada estudante",
        "Pode criar RAIs documentando o progresso de cada estudante",
        "Pode comentar nos PEAs e RAIs, facilitando comunicação com coordenador",
        "NÃO pode criar PAEEs, NÃO pode ver disciplinas de outros professores"
      ]
    }
  }
];