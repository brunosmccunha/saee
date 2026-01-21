export interface SystemFlow {
  id: string;
  title: string;
  description: string;
  category: string;
  mermaidCode: string;
  relatedTopics?: string[];
  legend?: Array<{ color: string; label: string }>;
  example?: {
    title: string;
    description: string;
    steps: string[];
  };
}

export const systemFlows: SystemFlow[] = [
  {
    id: 'paee-authorization-complete-flow',
    title: 'Fluxo Completo: Criação de PAEE com Autorização',
    category: 'students',
    description: 'Processo completo desde a criação do PAEE até a autorização final, incluindo validações e re-autorizações',
    mermaidCode: `
graph TD
    A[CLAI/Admin acessa PAEE/PEI] --> B{Criar Novo PAEE}
    B --> C{Tipo de Admin?}
    C -->|Admin Geral| D[Seleciona Grupo manualmente]
    C -->|CLAI/Admin Grupo| E[Grupo selecionado automaticamente]
    D --> F[Busca Estudante por nome/matrícula]
    E --> F
    F --> G{Estudante menor de idade?}
    G -->|Sim| H{Tem responsável cadastrado?}
    G -->|Não| J[Permite criar PAEE]
    H -->|Não| I[BLOQUEADO - Cadastrar responsável primeiro]
    H -->|Sim| J
    I --> K[Ir para Usuários e cadastrar responsável]
    K --> F
    J --> L[Criar PAEE status Em elaboração]
    L --> M[Módulo 1: Informações Educacionais]
    M --> N[Módulo 2: Dados Pessoais Estudante]
    N --> O[Módulo 3: Dados Família]
    O --> P[Módulo 4: Escolarização Prévia]
    P --> Q[Módulo 5: Escolarização Instituição]
    Q --> R{Todos módulos 1-5 completos?}
    R -->|Não| S[Continue preenchendo]
    S --> M
    R -->|Sim| T[Módulo 6: Solicitar Autorização]
    T --> U{Estudante maior de 18?}
    U -->|Sim| V[Notificação enviada ao ESTUDANTE]
    U -->|Não| W[Notificação enviada ao RESPONSÁVEL]
    V --> X[Autorizador acessa Módulo 6]
    W --> X
    X --> Y{Decisão do Autorizador}
    Y -->|Autorizar| Z[Preenche formulário: Nome, CPF, Assinatura, Observações]
    Y -->|Não Autorizar| AA[Preenche formulário com justificativa]
    Z --> AB[Envia resposta via Edge Function]
    AA --> AB
    AB --> AC[CLAI recebe notificação]
    AC --> AD{Tipo de resposta?}
    AD -->|Autorizada| AE[CLAI clica Seguir com Autorização]
    AD -->|Negada| AF[CLAI clica Concluir sem PEI]
    AE --> AG[PAEE status Ativo - Permite criar PEIs]
    AF --> AH[PAEE status Ativo - Gera Declaração de Recusa PDF]
    AG --> AI{Estudante mudou de menor para maior?}
    AI -->|Sim| AJ[CLAI clica Reencaminhar Autorização]
    AJ --> V
    AI -->|Não| AK[Processo finalizado - Criar PEIs]
    AH --> AL[Processo finalizado - Sem PEIs]
    
    style I fill:#ff6b6b
    style K fill:#ffd93d
    style AG fill:#51cf66
    style AH fill:#ff922b
    style AK fill:#51cf66
  `,
    legend: [
      { color: '#ff6b6b', label: 'Bloqueio/Erro' },
      { color: '#ffd93d', label: 'Ação corretiva necessária' },
      { color: '#51cf66', label: 'Sucesso/Conclusão' },
      { color: '#ff922b', label: 'Autorização negada' }
    ],
    relatedTopics: ['paee-create', 'paee-modules', 'users-create'],
    example: {
      title: 'Exemplo Prático: Maria (15 anos)',
      description: 'Processo completo de criação de PAEE para estudante menor de idade',
      steps: [
        'CLAI acessa PAEE/PEI > Novo PAEE',
        'Grupo "Campus Porto Alegre" selecionado automaticamente',
        'Busca estudante "Maria Silva" por nome',
        'Sistema detecta: Maria tem 15 anos e possui responsável cadastrado (João Silva)',
        'PAEE criado com status "Em elaboração"',
        'CLAI preenche Módulos 1-5 com dados de Maria',
        'No Módulo 6, CLAI clica "Solicitar Autorização"',
        'Sistema envia notificação para João Silva (responsável)',
        'João acessa sistema, vê todos os dados do PAEE',
        'João preenche: Nome completo, CPF 123.456.789-00, Assinatura "João Silva", Observações "Autorizo"',
        'João clica "Enviar Resposta"',
        'CLAI recebe notificação da autorização',
        'CLAI clica "Seguir com Autorização"',
        'PAEE de Maria fica "Ativo" e permite criação de PEIs',
        'Quando Maria completar 18 anos, sistema alertará para re-autorização'
      ]
    }
  },
  {
    id: 'pei-periodicity-flow',
    title: 'Criação de PEI com Periodicidade e Alertas',
    description: 'Fluxo detalhado de como a periodicidade do PEI define prazos e gera alertas automáticos',
    category: 'students',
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
    category: 'monitoring',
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
    category: 'students',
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
    category: 'collaboration',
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
    category: "students",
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
      { color: '#e3f2fd', label: 'Início do processo' },
      { color: '#c8e6c9', label: 'Autorizado' },
      { color: '#ffcdd2', label: 'Negado' },
      { color: '#fff9c4', label: 'PEI - Plano Individual' },
      { color: '#ffe0b2', label: 'PEA - Plano de Disciplina' },
      { color: '#f8bbd0', label: 'RAI - Relatório de Acompanhamento' }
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
    category: "permissions",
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
      { color: '#c8e6c9', label: 'Autorizado/Ativo' },
      { color: '#ffcdd2', label: 'Negado/Encerrado' },
      { color: '#fff9c4', label: 'Pendente de resposta' },
      { color: '#ffab91', label: 'Requer ação urgente' }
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
    category: "permissions",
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
      { color: '#e1bee7', label: 'Administradores' },
      { color: '#c5e1a5', label: 'CLAI' },
      { color: '#90caf9', label: 'Coordenadores' },
      { color: '#ffecb3', label: 'Estudantes' },
      { color: '#ffccbc', label: 'Professores' },
      { color: '#ef9a9a', label: 'Administração Geral' }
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
    category: "management",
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
      { color: '#e1f5fe', label: 'Início: Criação de curso' },
      { color: '#fff9c4', label: 'Configuração importante' },
      { color: '#c8e6c9', label: 'Configuração completa' },
      { color: '#ffcdd2', label: 'Ação necessária' }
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
    category: "monitoring",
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
      { color: '#fff9c4', label: 'Alerta amarelo (3-7 dias)' },
      { color: '#ffab91', label: 'Alerta vermelho urgente (0-2 dias)' },
      { color: '#ffcdd2', label: 'Alerta vermelho vencido' },
      { color: '#e1f5fe', label: 'Onde visualizar alertas' }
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
    category: "monitoring",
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
      { color: '#e1bee7', label: 'Admin Geral (acesso total)' },
      { color: '#ce93d8', label: 'Admin de Grupo' },
      { color: '#c5e1a5', label: 'CLAI' },
      { color: '#90caf9', label: 'Coordenador' },
      { color: '#ffccbc', label: 'Professor' },
      { color: '#ffecb3', label: 'Estudante ≥18 anos' },
      { color: '#fff9c4', label: 'Estudante <18 anos' },
      { color: '#a5d6a7', label: 'Responsável' }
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
  },
  {
    id: 'user-creation-flow',
    title: 'Criação de Usuário com Código de Ativação',
    description: 'Processo completo de criar usuário, gerar código de ativação e ativar conta',
    category: 'management',
    mermaidCode: `graph TD
    A[Admin acessa Usuários] --> B[Adicionar Usuário]
    B --> C[Preencher dados]
    C --> D[Edge Function: create-user]
    D --> E[Criar em users + auth.users]
    E --> F[Sincronizar IDs]
    F --> G{Gerar código?}
    G -->|Individual| H1[📱 Clique ícone QrCode na tabela]
    G -->|Lote| H2[🔄 Ver batch-activation-codes-flow]
    H1 --> I[Edge Function: generate-activation-code]
    H2 --> J[Edge Function: batch-generate-codes]
    I --> K[Gerar código único SHA-256 hash]
    J --> K
    K --> L[Armazenar APENAS HASH no banco]
    L --> M[⚠️ Código real mostrado UMA VEZ]
    M --> N[Admin envia código ao usuário]
    N --> O[Usuário acessa /ativar-conta]
    O --> P[Insere código + cria senha forte]
    P --> Q[Edge Function: activate-account]
    Q --> R[Validar código vs hash]
    R --> S[Ativar conta]
    S --> T[Login automático]
    T --> U[Trocar senha no primeiro acesso]
    U --> V[Conta ativada]
    
    style D fill:#4CAF50
    style I fill:#4CAF50
    style J fill:#4CAF50
    style Q fill:#4CAF50
    style M fill:#ff9800
    style V fill:#2196F3`,
    relatedTopics: ['user-create', 'activation-codes', 'batch-activation-codes', 'manage-activation-codes'],
    legend: [
      { color: '#4CAF50', label: 'Edge Functions' },
      { color: '#ff9800', label: 'Atenção: código não recuperável' },
      { color: '#2196F3', label: 'Conclusão' }
    ],
    example: {
      title: 'Gerenciamento de Códigos',
      description: 'Código perdido? Gere um novo!',
      steps: [
        'Admin cria usuário João Silva',
        'Admin clica no ícone 📱 (QrCode) na tabela de usuários',
        'Sistema gera código "ABC123XYZ" e mostra na tela',
        'Admin copia e envia código para João via email/WhatsApp',
        'Sistema armazena apenas o hash SHA-256 do código',
        'Se João perder o código: Admin clica 📱 novamente para gerar NOVO código',
        'Código antigo expira automaticamente após 7 dias',
        'Acesse "Gerenciar Códigos" para ver status (pendente, usado, expirado) e filtros'
      ]
    }
  },
  {
    id: 'batch-activation-codes-flow',
    title: 'Geração de Códigos em Lote',
    description: 'Como gerar códigos de ativação para múltiplos usuários de uma só vez',
    category: 'management',
    mermaidCode: `graph TD
    A[Admin acessa Usuários] --> B[Selecionar múltiplos usuários]
    B --> C[Filtrar: Usuários sem código ativo]
    C --> D[Clique Gerar Códigos em Lote]
    D --> E[Confirmar seleção]
    E --> F[Edge Function: batch-generate-codes]
    F --> G[Loop: Gerar código para cada usuário]
    G --> H[SHA-256 hash de cada código]
    H --> I[Armazenar APENAS hash no banco]
    I --> J[Montar CSV com códigos REAIS]
    J --> K[⬇️ Download automático do CSV]
    K --> L[Admin distribui códigos aos usuários]
    L --> M[Usuários ativam contas]
    
    style F fill:#4CAF50
    style K fill:#2196F3
    style I fill:#ff9800`,
    relatedTopics: ['batch-activation-codes', 'activation-codes', 'user-create'],
    legend: [
      { color: '#4CAF50', label: 'Edge Function' },
      { color: '#2196F3', label: 'Download automático' },
      { color: '#ff9800', label: 'Segurança: hash no banco' }
    ],
    example: {
      title: 'Exemplo Prático: 50 Novos Estudantes',
      description: 'Como ativar uma turma inteira de uma vez',
      steps: [
        '1. Admin acessa Usuários e filtra "Status: Pendente"',
        '2. Seleciona os 50 estudantes novos da turma 2025',
        '3. Clica em "Gerar Códigos em Lote"',
        '4. Sistema gera 50 códigos únicos em segundos',
        '5. CSV é BAIXADO AUTOMATICAMENTE com colunas: Nome, Email, Código, Link',
        '6. Admin abre CSV e vê todos os códigos reais (únicos)',
        '7. Admin imprime ou envia CSV para coordenador da turma',
        '8. Coordenador distribui códigos individualmente aos estudantes',
        '9. Estudantes acessam /ativar-conta e inserem seus códigos',
        '10. Admin acompanha status em "Gerenciar Códigos" (quantos ativaram, quantos pendentes)'
      ]
    }
  },
  {
    id: 'module8-discipline-removal-flow',
    title: 'Remoção de Disciplina do Módulo 8 (PEI)',
    description: 'Processo de remover disciplina com validações e notificação ao professor',
    category: 'students',
    mermaidCode: `graph TD
    A[Coordenador edita Módulo 8] --> B[Desmarca disciplina]
    B --> C{Tem PEA/RAI?}
    C -->|Não| D[Remove sem confirmação]
    C -->|Sim| E[⚠️ Dialog: Confirmar remoção]
    E --> F[Obrigatório: Campo Justificativa]
    F --> G[Confirmar remoção]
    G --> H[RPC: sync_pei_module8_disciplines]
    H --> I[Capturar teacher_id do PEA]
    I --> J[🗑️ Excluir PEA e RAI em cascata]
    J --> K[Registrar em pei_discipline_removal_log]
    K --> L[📧 Notificar professor]
    L --> M[Professor recebe: disciplina + estudante + motivo]
    M --> N[Remoção concluída]
    
    style E fill:#ff9800
    style F fill:#ff9800
    style J fill:#f44336
    style L fill:#2196F3
    style N fill:#4CAF50`,
    relatedTopics: ['pei-create', 'pea-create', 'discipline-removal'],
    legend: [
      { color: '#ff9800', label: 'Ação obrigatória' },
      { color: '#f44336', label: 'Exclusão cascata' },
      { color: '#2196F3', label: 'Notificação automática' },
      { color: '#4CAF50', label: 'Sucesso' }
    ],
    example: {
      title: 'Exemplo: Estudante Mudou de Turma',
      description: 'Como remover disciplina quando estudante não está mais na turma',
      steps: [
        '1. Coordenador abre PEI de Maria Silva',
        '2. Acessa Módulo 8: Escolarização Atual',
        '3. Vê disciplinas: Matemática (com PEA), Português (com PEA), História (sem PEA)',
        '4. Coordenador desmarca "História" → Remove sem confirmação (não tem PEA)',
        '5. Coordenador desmarca "Matemática" → Dialog aparece ⚠️',
        '6. Dialog informa: "Esta disciplina possui PEA e RAI. Eles serão EXCLUÍDOS."',
        '7. Coordenador preenche justificativa: "Estudante transferida para turma vespertino"',
        '8. Sistema exclui PEA e RAI de Matemática',
        '9. Sistema registra remoção no log com timestamp e motivo',
        '10. Professora de Matemática recebe notificação: "Disciplina Matemática removida do PEI de Maria Silva. Motivo: Estudante transferida..."',
        '11. PEA e RAI não podem ser recuperados - professor vê no histórico de remoções'
      ]
    }
  },
  {
    id: 'teacher-workflow-flow',
    title: 'Fluxo de Trabalho do Docente',
    description: 'Como professores acessam suas disciplinas, veem PAEE e criam PEA/RAI',
    category: 'students',
    mermaidCode: `graph TD
    A[👨‍🏫 Docente faz login] --> B[Menu: Disciplinas]
    B --> C[Listar MINHAS disciplinas]
    C --> D[Ver: Nome, Curso, Estudantes PAEE]
    D --> E[Filtrar por nome ou status]
    E --> F[Clique em disciplina]
    F --> G[Ver detalhes + Estudantes PAEE]
    G --> H{PEA existe?}
    H -->|Não| I[Criar PEA]
    H -->|Sim| J[Editar PEA existente]
    I --> K[Preencher Módulo PEA]
    J --> K
    K --> L[Salvar PEA]
    L --> M{PEA concluído?}
    M -->|Sim| N[RAI criado automaticamente]
    M -->|Não| O[Continuar preenchendo depois]
    N --> P[Preencher RAI]
    P --> Q[Documentar progresso do estudante]
    Q --> R[Salvar RAI]
    
    style A fill:#ffccbc
    style C fill:#e1f5fe
    style I fill:#c5e1a5
    style N fill:#fff9c4
    style R fill:#4CAF50`,
    relatedTopics: ['my-disciplines', 'pea-create', 'rai-create'],
    legend: [
      { color: '#ffccbc', label: 'Professor' },
      { color: '#e1f5fe', label: 'Disciplinas' },
      { color: '#c5e1a5', label: 'PEA' },
      { color: '#fff9c4', label: 'RAI' },
      { color: '#4CAF50', label: 'Conclusão' }
    ],
    example: {
      title: 'Dia a Dia: Professora Carolina',
      description: 'Como Carolina gerencia suas disciplinas e estudantes PAEE',
      steps: [
        '1. Carolina faz login no sistema',
        '2. Menu lateral: clica em "Disciplinas"',
        '3. Vê suas 2 disciplinas: Matemática I (3 estudantes PAEE), Matemática II (1 estudante PAEE)',
        '4. Clica em "Matemática I"',
        '5. Vê lista de 3 estudantes: João (PEA pendente), Maria (PEA completo), Pedro (sem PEA)',
        '6. Clica em "João Silva" para criar PEA',
        '7. Preenche adaptações necessárias para João em Matemática',
        '8. Salva PEA (ainda não concluído)',
        '9. Uma semana depois, Carolina finaliza PEA de João',
        '10. Sistema cria automaticamente RAI para João',
        '11. Carolina preenche RAI mensalmente documentando progresso',
        '12. Recebe alertas em "Demandas" quando RAI está próximo do vencimento'
      ]
    }
  },
  {
    id: 'consolidated-views-flow',
    title: 'Visualizações Consolidadas e Exportação PDF',
    description: 'Como acessar visão completa de documentos e exportar em PDF',
    category: 'monitoring',
    mermaidCode: `graph TD
    A[Acessar documento] --> B[Clique Ver Consolidado]
    B --> C{Tipo de documento?}
    C -->|PAEE| D[Visão completa do estudante]
    C -->|PEI| E[Módulos 7-11 + disciplinas]
    C -->|PEA| F[Plano de ensino completo]
    C -->|RAI| G[Relatório completo]
    D --> H[Todos os 6 módulos PAEE]
    E --> I[Todos os 5 módulos PEI]
    F --> J[Estratégias e adaptações]
    G --> K[Evolução e observações]
    H --> L[Exportar PDF]
    I --> L
    J --> L
    K --> L
    L --> M[PDF gerado com formatação]
    M --> N[Download automático]
    
    style B fill:#2196F3
    style D fill:#e1bee7
    style E fill:#c5e1a5
    style F fill:#ffecb3
    style G fill:#ffccbc
    style N fill:#4CAF50`,
    relatedTopics: ['paee-consolidated', 'pei-consolidated', 'pea-consolidated', 'rai-consolidated'],
    legend: [
      { color: '#2196F3', label: 'Visão Consolidada' },
      { color: '#e1bee7', label: 'PAEE' },
      { color: '#c5e1a5', label: 'PEI' },
      { color: '#ffecb3', label: 'PEA' },
      { color: '#ffccbc', label: 'RAI' },
      { color: '#4CAF50', label: 'PDF exportado' }
    ],
    example: {
      title: 'Reunião com Família',
      description: 'Como preparar documentação completa para reunião',
      steps: [
        '1. Coordenador precisa apresentar situação de Maria aos pais',
        '2. Acessa PAEE de Maria Silva',
        '3. Clica em "Ver Consolidado" no topo da página',
        '4. Sistema carrega TODOS os 6 módulos do PAEE em uma única página',
        '5. Coordenador revisa informações: dados pessoais, família, histórico escolar',
        '6. Clica em "Exportar PDF"',
        '7. PDF é gerado com logo, cabeçalho, todos os campos formatados',
        '8. Download automático: "PAEE_Maria_Silva_2025-01-15.pdf"',
        '9. Coordenador também exporta PEI consolidado de Maria',
        '10. Imprime ambos PDFs para levar à reunião com os pais'
      ]
    }
  },
  {
    id: 'first-access-flow',
    title: 'Primeiro Acesso e Ativação de Conta',
    description: 'Processo completo de ativação de conta com código e troca de senha obrigatória',
    category: 'management',
    mermaidCode: `graph TD
    A[Usuário recebe código] --> B[Acessar /ativar-conta]
    B --> C[Inserir código de ativação]
    C --> D{Código válido?}
    D -->|Não| E[❌ Erro: código inválido/expirado]
    D -->|Sim| F[Criar senha forte]
    F --> G[Validar requisitos]
    G --> H{Senha válida?}
    H -->|Não| I[❌ Erro: senha fraca]
    H -->|Sim| J[Edge Function: activate-account]
    J --> K[Comparar código vs hash]
    K --> L[Ativar conta em auth.users]
    L --> M[Marcar código como usado]
    M --> N[Login automático]
    N --> O{Primeiro acesso?}
    O -->|Sim| P[⚠️ Trocar senha obrigatória]
    O -->|Não| Q[Dashboard]
    P --> R[Criar nova senha]
    R --> S[Confirmar nova senha]
    S --> T[Senha atualizada]
    T --> Q
    
    style E fill:#f44336
    style I fill:#f44336
    style J fill:#4CAF50
    style P fill:#ff9800
    style Q fill:#2196F3`,
    relatedTopics: ['activation-codes', 'user-create', 'password-change'],
    legend: [
      { color: '#f44336', label: 'Erro' },
      { color: '#4CAF50', label: 'Edge Function' },
      { color: '#ff9800', label: 'Ação obrigatória' },
      { color: '#2196F3', label: 'Sucesso' }
    ],
    example: {
      title: 'João Ativa Sua Conta',
      description: 'Passo a passo do primeiro acesso de um novo usuário',
      steps: [
        '1. Admin cria usuário João Silva e gera código "ABC123XYZ"',
        '2. Admin envia código para João via email',
        '3. João acessa o link https://sistema.edu/ativar-conta',
        '4. João insere código "ABC123XYZ"',
        '5. Sistema valida código (compara com hash armazenado)',
        '6. João cria senha: "S3nh@Forte!123"',
        '7. Sistema valida: mínimo 8 caracteres, maiúscula, minúscula, número, especial',
        '8. Senha aceita: conta ativada automaticamente',
        '9. João é redirecionado para tela de trocar senha (primeiro acesso)',
        '10. João cria nova senha definitiva: "MinhaS3nh@2025"',
        '11. João confirma nova senha',
        '12. Sistema atualiza senha e redireciona para Dashboard',
        '13. João pode usar o sistema normalmente'
      ]
    }
  },
  {
    id: 'responsible-linkage-flow',
    title: 'Vinculação de Responsáveis a Estudantes Menores',
    description: 'Como vincular responsáveis e validações de idade para autorizações',
    category: 'management',
    mermaidCode: `graph TD
    A[Estudante < 18 anos] --> B[Obrigatório vincular responsável]
    B --> C[Buscar ou criar responsável]
    C --> D[Salvar em responsible_students]
    D --> E[Validação: responsável > 18]
    E --> F[Vínculo criado]
    F --> G[Autorização PAEE vai para responsável]
    G --> H[Estudante completa 18]
    H --> I[Re-autorização necessária]
    
    style B fill:#ff9800
    style G fill:#2196F3
    style I fill:#9C27B0`,
    relatedTopics: ['users-create', 'paee-authorization'],
    legend: [
      { color: '#ff9800', label: 'Obrigatoriedade' },
      { color: '#2196F3', label: 'Autorização via Responsável' },
      { color: '#9C27B0', label: 'Re-autorização' }
    ]
  },
  {
    id: 'audit-center-flow',
    title: 'Central de Auditoria de Permissões',
    description: 'Como visualizar e filtrar logs de alterações em permissões, perfis e grupos',
    category: 'permissions',
    mermaidCode: `graph TD
    A[Admin acessa /auditoria] --> B[3 abas disponíveis]
    B --> C[Permissões]
    B --> D[Ações]
    B --> E[Remoções]
    C --> F[RPC: get_all_user_permissions_data]
    F --> G[Visualizar permissões por usuário]
    D --> H[Buscar em audit_logs]
    H --> I[Histórico de alterações]
    E --> J[pei_discipline_removal_logs]
    J --> K[Histórico de remoções]
    
    style F fill:#4CAF50
    style H fill:#4CAF50
    style J fill:#4CAF50`,
    relatedTopics: ['audit-center'],
    legend: [
      { color: '#4CAF50', label: 'RPCs/Queries' }
    ]
  },
  {
    id: 'permission-diagnostics-flow',
    title: 'Diagnóstico e Testes de Permissões',
    description: 'Como testar permissões de usuários e identificar problemas de acesso',
    category: 'permissions',
    mermaidCode: `graph TD
    A[Admin acessa /diagnostico-permissoes] --> B[RPC: get_all_user_permissions_data]
    B --> C[Listar usuários e permissões]
    C --> D[Testar cada permissão]
    D --> E{Tem permissão?}
    E -->|Sim| F[Badge verde ✓]
    E -->|Não| G[Badge vermelho ✗]
    F --> H[OK]
    G --> I[Identificar problema]
    I --> J[Adicionar a perfil/grupo]
    
    style B fill:#4CAF50
    style F fill:#4CAF50
    style G fill:#f44336`,
    relatedTopics: ['permission-diagnostics'],
    legend: [
      { color: '#4CAF50', label: 'Permissão OK' },
      { color: '#f44336', label: 'Permissão faltante' }
    ]
  },
  {
    id: 'notifications-flow',
    title: 'Sistema de Notificações',
    description: 'Como notificações são criadas, enviadas e visualizadas pelos usuários',
    category: 'collaboration',
    mermaidCode: `graph TD
    A[Evento no sistema] --> B[Trigger cria notificação]
    B --> C[INSERT em notifications]
    C --> D[Supabase Realtime]
    D --> E[Cliente recebe evento]
    E --> F[Sino atualiza badge]
    F --> G[Usuário clica sino]
    G --> H[NotificationPanel]
    H --> I[Clicar notificação]
    I --> J[Marcar como lida]
    J --> K[Redirecionar para documento]
    
    style B fill:#4CAF50
    style D fill:#2196F3
    style K fill:#ff9800`,
    relatedTopics: ['notifications'],
    legend: [
      { color: '#4CAF50', label: 'Triggers' },
      { color: '#2196F3', label: 'Real-time' },
      { color: '#ff9800', label: 'Navegação' }
    ]
  },
  {
    id: 'reauthorization-18-flow',
    title: 'Re-autorização ao Completar 18 Anos',
    description: 'Processo automático de solicitar re-autorização quando estudante atinge maioridade',
    category: 'permissions',
    mermaidCode: `graph TD
    A[Estudante < 18 com PAEE] --> B[Responsável autorizou]
    B --> C[Sistema monitora idade]
    C --> D[Estudante completa 18]
    D --> E[Notificação para estudante]
    E --> F[Estudante re-autoriza]
    F --> G{Aceita?}
    G -->|Sim| H[PAEE continua ativo]
    G -->|Não| I[PAEE e PEIs inativos]
    
    style D fill:#ff9800
    style H fill:#4CAF50
    style I fill:#f44336`,
    relatedTopics: ['paee-authorization'],
    legend: [
      { color: '#ff9800', label: 'Evento Re-autorização' },
      { color: '#4CAF50', label: 'Aceita' },
      { color: '#f44336', label: 'Recusa' }
    ]
  },
  {
    id: 'user-deactivation-flow',
    title: 'Desativação e Exclusão de Usuários',
    description: 'Regras de negócio para desativar ou excluir usuários baseado em dependências com documentos do sistema',
    category: 'management',
    mermaidCode: `graph TD
    A[Admin clica Desativar] --> B[Sistema verifica dependências]
    B --> C[RPC: user_has_dependencies]
    C --> D{Tem documentos?<br/>PAEE/PEI/PEA/RAI}
    
    D -->|Sim| E[Mostrar contagem<br/>de documentos]
    E --> F["2 PAEEs, 1 PEI, 3 PEAs..."]
    F --> G[Apenas DESATIVAÇÃO<br/>permitida]
    G --> H[Soft delete:<br/>is_active = false]
    H --> I[Dados preservados<br/>para histórico]
    I --> J[Pode reativar<br/>depois]
    
    D -->|Não| K[Mostrar opções]
    K --> L{Escolher ação}
    L -->|Desativar| H
    L -->|Excluir| M[Hard delete:<br/>remove do banco]
    M --> N[Dados perdidos<br/>permanentemente]
    
    style E fill:#ff9800,color:#000
    style G fill:#2196F3,color:#fff
    style M fill:#f44336,color:#fff
    style J fill:#4CAF50,color:#fff
    style N fill:#f44336,color:#fff`,
    legend: [
      { color: '#ff9800', label: 'Dependências encontradas' },
      { color: '#2196F3', label: 'Desativação (preserva dados)' },
      { color: '#f44336', label: 'Exclusão permanente' },
      { color: '#4CAF50', label: 'Ação reversível' }
    ],
    relatedTopics: ['user-deactivate', 'user-reactivate'],
    example: {
      title: 'Exemplo: Professor com documentos vs Estudante novo',
      description: 'Comparando as opções disponíveis para diferentes cenários',
      steps: [
        'CENÁRIO 1: Professor Carlos (leciona disciplinas com PAEEs)',
        '1. Admin tenta desativar Professor Carlos',
        '2. Sistema verifica: 5 PAEEs, 8 PEAs, 12 RAIs vinculados',
        '3. Dialog mostra: "Este usuário possui registros em documentos"',
        '4. Única opção disponível: Desativar',
        '5. Admin confirma - Carlos não pode mais logar',
        '6. Todos os dados e documentos são preservados',
        '',
        'CENÁRIO 2: Estudante Maria (cadastrada mas sem PAEE)',
        '1. Admin tenta desativar Estudante Maria',
        '2. Sistema verifica: 0 documentos vinculados',
        '3. Dialog mostra: "Escolha uma ação"',
        '4. Admin tem duas opções: Desativar ou Excluir',
        '5. Se escolher Excluir: Maria é removida permanentemente',
        '6. Se escolher Desativar: Maria pode ser reativada depois'
      ]
    }
  }
];