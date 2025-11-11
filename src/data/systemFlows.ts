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
    id: "paee-pei-pea-rai-flow",
    title: "Fluxo Completo: PAEE → PEI → PEA → RAI",
    description: "Visão completa do processo desde a criação do PAEE até os relatórios de acompanhamento",
    category: "students",
    mermaidCode: `graph LR
    subgraph " 📋 PAEE"
      A["👤 Estudante<br/>com NEE"] --> B["✅ Criar<br/>PAEE"]
      B --> C{"🔑 Autorizar"}
      C -->|"✓ Sim"| D["✅ Autorizado"]
      C -->|"✗ Não"| E["❌ Negado"]
    end
    
    subgraph " 📚 PEI"
      D --> F["📝 Criar PEI"]
      F --> G["📅 Definir<br/>periodicidade"]
      G --> H["➕ Adicionar<br/>disciplinas"]
    end
    
    subgraph " 📖 PEA"
      H --> I["📄 Criar PEA<br/>por disciplina"]
      I --> J["👨‍🏫 Docente<br/>preenche"]
    end
    
    subgraph " 📊 RAI"
      J --> K["📈 Acompanhamento<br/>periódico"]
      K --> L["📋 Criar RAI"]
      L --> M{"🔄 Ajustes?"}
      M -->|"Sim"| N["♻️ Atualizar<br/>PEA"]
      M -->|"Não"| K
      N --> K
    end
    
    style A fill:#e3f2fd,stroke:#1976d2,stroke-width:2px
    style D fill:#c8e6c9,stroke:#388e3c,stroke-width:2px
    style E fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px
    style F fill:#fff9c4,stroke:#f57c00,stroke-width:2px
    style I fill:#ffe0b2,stroke:#e65100,stroke-width:2px
    style L fill:#f8bbd0,stroke:#c2185b,stroke-width:2px`,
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
    subgraph " 🎯 CRIAÇÃO"
      A["👤 Coordenador<br/>cria PAEE"] --> B{"📅 Idade?"}
    end
    
    subgraph " 📨 SOLICITAÇÃO"
      B -->|"< 18"| C["📧 Enviar para<br/>Responsável"]
      B -->|"≥ 18"| D["📧 Enviar para<br/>Estudante"]
    end
    
    subgraph " ✅ RESPOSTA"
      C --> E{"💬 Resposta"}
      D --> E
      E -->|"✓ Autoriza"| F["✅ Autorizado"]
      E -->|"✗ Nega"| G["❌ Negado"]
      E -->|"⏰ Sem resposta"| H["⏳ Pendente"]
    end
    
    subgraph " 🎂 RE-AUTORIZAÇÃO AOS 18"
      F --> I{"🎂 Completou<br/>18 anos?"}
      I -->|"Não"| J["✅ Continua<br/>válido"]
      I -->|"Sim"| K["⚠️ NECESSÁRIA<br/>RE-AUTORIZAÇÃO"]
      K --> L["📧 Notificar<br/>estudante"]
      L --> M{"💬 Autoriza?"}
      M -->|"Sim"| N["✅ Continua<br/>ativo"]
      M -->|"Não"| O["🛑 Encerrar<br/>PAEE"]
    end
    
    style F fill:#c8e6c9,stroke:#388e3c,stroke-width:3px
    style G fill:#ffcdd2,stroke:#d32f2f,stroke-width:3px
    style H fill:#fff9c4,stroke:#f57c00,stroke-width:2px
    style K fill:#ffab91,stroke:#e64a19,stroke-width:3px
    style N fill:#c8e6c9,stroke:#388e3c,stroke-width:3px
    style O fill:#ffcdd2,stroke:#d32f2f,stroke-width:3px`,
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
    subgraph " 🏫 GRUPO DE PERMISSÃO"
      A["👨‍💼 Admin cria<br/>grupo"] --> B["🏢 Ex: Campus<br/>Porto Alegre"]
      B --> C["⚙️ Sistema cria<br/>5 perfis padrão"]
    end
    
    subgraph " 👥 PERFIS AUTOMÁTICOS"
      C --> P1["👨‍💼 Admin"]
      C --> P2["👩‍⚕️ CLAI"]
      C --> P3["👨‍🏫 Coordenadores"]
      C --> P4["👨‍🎓 Estudantes"]
      C --> P5["👩‍🏫 Professores"]
    end
    
    subgraph " 🔐 PERMISSÕES"
      P1 --> A1["🔓 Acesso total<br/>ao grupo"]
      P2 --> A2["📋 Gestão<br/>PAEEs/PEIs"]
      P3 --> A3["📚 Gestão<br/>de cursos"]
      P4 --> A4["👁️ Ver próprios<br/>documentos"]
      P5 --> A5["✏️ Edição<br/>PEAs/RAIs"]
    end
    
    subgraph " 🌐 ESPECIAL"
      D["⭐ Administração<br/>Geral"] --> E["🌍 Acesso<br/>GLOBAL"]
    end
    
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
    subgraph " 📚 CRIAR CURSO"
      A["👨‍💼 Admin/<br/>Coordenador"] --> B["➕ Criar<br/>Curso"]
      B --> C["📝 Dados básicos"]
      C --> D["🏢 Atribuir<br/>ao grupo"]
      D --> E["👤 Definir<br/>coordenador"]
    end
    
    subgraph " 🗂️ ESTRUTURA"
      E --> F["📅 Adicionar<br/>Anos"]
      F --> G["📆 Adicionar<br/>Semestres"]
      G --> H["📖 Adicionar<br/>Disciplinas"]
    end
    
    subgraph " 👨‍🏫 DOCENTES"
      H --> I["➕ Adicionar<br/>Docente"]
      I --> J{"📌 Tipo?"}
      J -->|"Titular"| K["👨‍🏫 Titular"]
      J -->|"Substituto"| L["👨‍🏫 Substituto"]
      K --> M{"✅ Ativo?"}
      L --> M
      M -->|"✓ Tem ativo"| N["✅ Pronto para<br/>PEAs/RAIs"]
      M -->|"✗ Sem ativo"| O["⚠️ Adicionar<br/>pelo menos 1"]
    end
    
    style B fill:#e1f5fe,stroke:#0277bd,stroke-width:2px
    style E fill:#fff9c4,stroke:#f57c00,stroke-width:2px
    style N fill:#c8e6c9,stroke:#388e3c,stroke-width:3px
    style O fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px`,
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
    subgraph " 📅 PERIODICIDADE"
      A["📝 PEI criado"] --> B{"⏰ Periodicidade?"}
      B -->|"Mensal"| C["30 dias"]
      B -->|"Bimestral"| D["60 dias"]
      B -->|"Trimestral"| E["90 dias"]
      B -->|"Semestral"| F["180 dias"]
      B -->|"Anual"| G["365 dias"]
    end
    
    subgraph " ⏱️ MONITORAMENTO"
      C & D & E & F & G --> H["🔍 Sistema<br/>monitora"]
      H --> I{"📊 Dias<br/>restantes?"}
    end
    
    subgraph " 🚨 ALERTAS"
      I -->|"> 7 dias"| J["✅ Sem alerta"]
      I -->|"3-7 dias"| K["⚠️ AMARELO<br/>Próximo"]
      I -->|"0-2 dias"| L["🔴 VERMELHO<br/>Urgente"]
      I -->|"Vencido"| M["🔴 VERMELHO<br/>Vencido"]
    end
    
    subgraph " 🔄 RESET"
      N["📋 RAI criado"] --> O["♻️ Reset<br/>contador"]
      O --> H
    end
    
    K & L & M --> P["📱 Página<br/>Demandas"]
    P --> Q["📊 Dashboard"]
    
    style K fill:#fff9c4,stroke:#f57c00,stroke-width:3px
    style L fill:#ffab91,stroke:#e64a19,stroke-width:3px
    style M fill:#ffcdd2,stroke:#d32f2f,stroke-width:3px
    style Q fill:#e1f5fe,stroke:#0277bd,stroke-width:2px`,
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
    A["🔐 Login"] --> B{"👤 Perfil?"}
    
    subgraph " 🌐 ADMIN GERAL"
      B -->|"Admin Geral"| C["⭐ Acesso<br/>GLOBAL"]
      C --> C1["🌍 Todos grupos"]
      C --> C2["📋 Todos PAEEs"]
    end
    
    subgraph " 👨‍💼 ADMIN GRUPO"
      B -->|"Admin Grupo"| D["🏢 Acesso<br/>ao GRUPO"]
      D --> D1["👥 Usuários<br/>do grupo"]
      D --> D2["📋 PAEEs<br/>do grupo"]
    end
    
    subgraph " 👩‍⚕️ CLAI"
      B -->|"CLAI"| E["📋 Gestão<br/>PAEEs"]
      E --> E1["➕ Criar PAEEs"]
      E --> E2["📧 Solicitar<br/>autorizações"]
    end
    
    subgraph " 👨‍🏫 COORDENADOR"
      B -->|"Coordenador"| F["📚 Gestão<br/>do CURSO"]
      F --> F1["📝 PEIs do<br/>curso"]
      F --> F2["💬 Comentar<br/>PEAs/RAIs"]
    end
    
    subgraph " 👩‍🏫 PROFESSOR"
      B -->|"Professor"| G["✏️ Edição<br/>PEAs/RAIs"]
      G --> G1["📄 Suas<br/>disciplinas"]
      G --> G2["📊 Criar RAIs"]
    end
    
    subgraph " 👨‍🎓 ESTUDANTE ≥18"
      B -->|"Estudante ≥18"| H["👁️ Ver<br/>próprios"]
      H --> H1["✅ Autorizar<br/>PAEE"]
      H --> H2["📋 Ver tudo<br/>completo"]
    end
    
    subgraph " 👶 ESTUDANTE <18"
      B -->|"Estudante <18"| I["👁️ Ver<br/>limitado"]
      I --> I1["📋 Ver alguns<br/>campos"]
    end
    
    subgraph " 👨‍👩‍👧 RESPONSÁVEL"
      B -->|"Responsável"| J["👁️ Ver do<br/>menor"]
      J --> J1["✅ Autorizar<br/>PAEE"]
      J --> J2["📋 Acompanhar<br/>tudo"]
    end
    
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
  }
];
