export interface SystemFlow {
  id: string;
  title: string;
  description: string;
  mermaidCode: string;
  relatedTopics?: string[];
}

export const systemFlows: SystemFlow[] = [
  {
    id: "paee-pei-pea-rai-flow",
    title: "Fluxo Completo: PAEE → PEI → PEA → RAI",
    description: "Visão completa do processo desde a criação do PAEE até os relatórios de acompanhamento",
    mermaidCode: `graph TD
    A[Estudante com necessidade educacional especial] --> B{Estudante cadastrado?}
    B -->|Não| C[Cadastrar usuário estudante]
    B -->|Sim| D[Criar PAEE]
    C --> D
    D --> E{Estudante >= 18 anos?}
    E -->|Sim| F[Estudante autoriza PAEE]
    E -->|Não| G[Responsável autoriza PAEE]
    F --> H{Autorizado?}
    G --> H
    H -->|Não| I[PAEE Negado - Fim]
    H -->|Sim| J[PAEE Autorizado]
    J --> K[Criar PEI para curso/ano]
    K --> L[Definir periodicidade de avaliação]
    L --> M[Adicionar disciplinas ao PEI]
    M --> N[Criar PEA para cada disciplina]
    N --> O[Docente preenche adaptações no PEA]
    O --> P[Acompanhamento periódico]
    P --> Q[Criar RAI conforme periodicidade]
    Q --> R[Docente registra progressos/dificuldades]
    R --> S{Necessita ajustes?}
    S -->|Sim| T[Atualizar PEA com novas estratégias]
    S -->|Não| U[Continuar acompanhamento]
    T --> P
    U --> P
    
    style A fill:#e3f2fd
    style J fill:#c8e6c9
    style I fill:#ffcdd2
    style K fill:#fff9c4
    style N fill:#ffe0b2
    style Q fill:#f8bbd0`,
    relatedTopics: ["paee-create", "pei-create", "pea-create", "rai-create"]
  },
  {
    id: "paee-authorization-flow",
    title: "Fluxo de Autorização de PAEE",
    description: "Processo detalhado de autorização incluindo re-autorização quando estudante completa 18 anos",
    mermaidCode: `graph TD
    A[Coordenador cria PAEE] --> B{Verifica idade do estudante}
    B -->|Menor de 18| C[Sistema envia solicitação ao responsável]
    B -->|Maior ou igual a 18| D[Sistema envia solicitação ao estudante]
    
    C --> E{Responsável responde}
    D --> F{Estudante responde}
    
    E -->|Autoriza| G[PAEE Autorizado]
    E -->|Nega| H[PAEE Negado]
    E -->|Sem resposta| I[PAEE Pendente]
    
    F -->|Autoriza| G
    F -->|Nega| H
    F -->|Sem resposta| I
    
    G --> J[Pode criar PEIs]
    H --> K[Coordenador pode reenviar solicitação]
    I --> L[Aguardando resposta]
    
    K --> B
    L --> M{Passou do prazo?}
    M -->|Não| L
    M -->|Sim| N[Coordenador deve reenviar]
    N --> B
    
    J --> O{Estudante completa 18 anos?}
    O -->|Não| P[Continua com autorização válida]
    O -->|Sim| Q[NECESSÁRIA RE-AUTORIZAÇÃO]
    Q --> R[Notificar estudante]
    R --> S{Estudante autoriza novamente?}
    S -->|Sim| T[PAEE continua ativo]
    S -->|Não| U[PAEE deve ser encerrado]
    
    style G fill:#c8e6c9
    style H fill:#ffcdd2
    style I fill:#fff9c4
    style Q fill:#ffab91
    style T fill:#c8e6c9
    style U fill:#ffcdd2`,
    relatedTopics: ["paee-authorization", "paee-create"]
  },
  {
    id: "permission-groups-flow",
    title: "Fluxo de Permissões e Grupos",
    description: "Como funcionam os grupos de permissão e perfis de acesso no sistema",
    mermaidCode: `graph TD
    A[Administrador do Sistema] --> B[Criar Grupo de Permissão]
    B --> C[Exemplo: Campus Porto Alegre]
    C --> D[Sistema cria automaticamente 5 perfis padrão]
    
    D --> E1[Perfil: Administradores]
    D --> E2[Perfil: CLAI]
    D --> E3[Perfil: Coordenadores]
    D --> E4[Perfil: Estudantes]
    D --> E5[Perfil: Professores]
    
    E1 --> F1[Acesso total ao grupo]
    E2 --> F2[Gestão de PAEEs e PEIs]
    E3 --> F3[Gestão de cursos e PEIs do curso]
    E4 --> F4[Visualização dos próprios PAEEs/PEIs]
    E5 --> F5[Edição de PEAs e RAIs das disciplinas]
    
    G[Administrador adiciona usuários] --> H{Tipo de usuário?}
    H -->|Coordenador| I[Adicionar ao perfil Coordenadores]
    H -->|Docente| J[Adicionar ao perfil Professores]
    H -->|Estudante| K[Adicionar ao perfil Estudantes]
    H -->|CLAI| L[Adicionar ao perfil CLAI]
    
    I --> M[Atribuir coordenação de cursos]
    J --> N[Vincular a disciplinas]
    K --> O[Pode ter PAEE criado]
    L --> P[Pode gerenciar todos os PAEEs do grupo]
    
    Q[Grupo Especial: Administração Geral] --> R[Acesso global ao sistema]
    R --> S[Não restrito a nenhum grupo específico]
    
    style E1 fill:#e1bee7
    style E2 fill:#c5e1a5
    style E3 fill:#90caf9
    style E4 fill:#ffecb3
    style E5 fill:#ffccbc
    style Q fill:#ef9a9a`,
    relatedTopics: ["permission-groups", "permission-profiles"]
  },
  {
    id: "course-management-flow",
    title: "Fluxo de Gestão de Cursos",
    description: "Processo de criação e gerenciamento da estrutura de cursos, disciplinas e docentes",
    mermaidCode: `graph TD
    A[Administrador/Coordenador] --> B[Criar Curso]
    B --> C[Definir dados básicos]
    C --> D[Nome, código, nível, modalidade, turno]
    D --> E[Atribuir ao Grupo de Permissão Campus]
    E --> F[Definir Coordenador do Curso]
    
    F --> G[Estruturar hierarquia do curso]
    G --> H1[Adicionar Ano 1º Ano]
    G --> H2[Adicionar Ano 2º Ano]
    G --> H3[Adicionar Ano 3º Ano]
    
    H1 --> I1[Adicionar Semestre 1]
    I1 --> I2[Adicionar Semestre 2]
    
    I1 --> J1[Adicionar Disciplinas]
    J1 --> K1[Matemática I]
    J1 --> K2[Português I]
    J1 --> K3[História I]
    
    K1 --> L[Gerenciar Docentes da Disciplina]
    L --> M{Adicionar docente}
    M --> N1[Tipo: Titular]
    M --> N2[Tipo: Substituto]
    
    N1 --> O[Definir se está ativo/inativo]
    N2 --> O
    
    O --> P{Disciplina tem docente ativo?}
    P -->|Não| Q[OBRIGATÓRIO ter pelo menos 1 ativo]
    P -->|Sim| R[Disciplina pronta para PEAs/RAIs]
    
    Q --> M
    R --> S[Professores podem criar/editar PEAs]
    
    T[Visualização em Árvore] --> U[Ver toda hierarquia]
    U --> V[Quick Actions para adicionar elementos]
    V --> W[Arrastar e reorganizar se necessário]
    
    style B fill:#e1f5fe
    style F fill:#fff9c4
    style R fill:#c8e6c9
    style Q fill:#ffcdd2`,
    relatedTopics: ["course-create", "discipline-teachers"]
  },
  {
    id: "deadline-alerts-flow",
    title: "Fluxo de Alertas e Prazos",
    description: "Como o sistema calcula e notifica sobre prazos de PEIs, PEAs e RAIs",
    mermaidCode: `graph TD
    A[PEI é criado com periodicidade definida] --> B{Qual periodicidade?}
    B -->|Mensal| C[Prazo: 30 dias]
    B -->|Bimestral| D[Prazo: 60 dias]
    B -->|Trimestral| E[Prazo: 90 dias]
    B -->|Semestral| F[Prazo: 180 dias]
    B -->|Anual| G[Prazo: 365 dias]
    
    C --> H[Sistema monitora data de criação]
    D --> H
    E --> H
    F --> H
    G --> H
    
    H --> I{Quantos dias faltam?}
    I -->|Mais de 7 dias| J[Sem alerta]
    I -->|3-7 dias| K[Alerta AMARELO - Próximo do vencimento]
    I -->|0-2 dias| L[Alerta VERMELHO - Urgente]
    I -->|Vencido| M[Alerta VERMELHO - Vencido]
    
    K --> N[Aparece na página Demandas]
    L --> N
    M --> N
    
    N --> O{Quem vê o alerta?}
    O -->|Coordenador| P[Todos os alertas do seu curso]
    O -->|Docente| Q[Apenas alertas dos seus PEAs/RAIs]
    O -->|CLAI| R[Todos os alertas do grupo]
    O -->|Estudante| S[Alertas dos seus documentos]
    
    P --> T[Dashboard também exibe alertas]
    Q --> T
    R --> T
    S --> T
    
    U[RAI é criado] --> V[Reseta o contador de prazo]
    V --> H
    
    style K fill:#fff9c4
    style L fill:#ffab91
    style M fill:#ffcdd2
    style T fill:#e1f5fe`,
    relatedTopics: ["deadline-alerts", "pei-create", "rai-create"]
  },
  {
    id: "user-view-permissions-flow",
    title: "Fluxo de Visualização por Perfil de Usuário",
    description: "O que cada tipo de usuário pode visualizar e fazer no sistema",
    mermaidCode: `graph TD
    A[Usuário faz login] --> B{Qual perfil?}
    
    B -->|Administração Geral| C[Acesso GLOBAL]
    C --> C1[Ver todos os grupos]
    C --> C2[Ver todos os PAEEs/PEIs]
    C --> C3[Gerenciar permissões globais]
    
    B -->|Administrador de Grupo| D[Acesso ao GRUPO]
    D --> D1[Ver usuários do grupo]
    D --> D2[Ver PAEEs/PEIs do grupo]
    D --> D3[Gerenciar permissões do grupo]
    
    B -->|CLAI| E[Gestão de PAEEs]
    E --> E1[Criar/editar PAEEs do grupo]
    E --> E2[Solicitar autorizações]
    E --> E3[Ver todos os PEIs do grupo]
    
    B -->|Coordenador de Curso| F[Gestão do CURSO]
    F --> F1[Ver PEIs do curso]
    F --> F2[Gerenciar estrutura do curso]
    F --> F3[Ver PEAs/RAIs de todas as disciplinas]
    F --> F4[Comentar em PEAs/RAIs]
    
    B -->|Professor| G[Edição de PEAs/RAIs]
    G --> G1[Ver disciplinas que leciona]
    G --> G2[Criar/editar PEAs das disciplinas]
    G --> G3[Criar/editar RAIs]
    G --> G4[Comentar em PEAs/RAIs]
    
    B -->|Estudante Maior de Idade| H[Visualização própria]
    H --> H1[Ver seu PAEE]
    H --> H2[Autorizar/negar PAEE]
    H --> H3[Ver seus PEIs completos]
    H --> H4[Ver PEAs e RAIs]
    
    B -->|Estudante Menor de Idade| I[Visualização limitada]
    I --> I1[Ver seu PAEE após autorização]
    I --> I2[Ver alguns campos dos PEIs]
    I --> I3[Não vê detalhes de PEAs/RAIs]
    
    B -->|Responsável| J[Visualização do menor]
    J --> J1[Autorizar/negar PAEE do menor]
    J --> J2[Ver PAEE completo do menor]
    J --> J3[Ver PEIs, PEAs e RAIs do menor]
    J --> J4[Acompanhar evolução]
    
    style C fill:#e1bee7
    style D fill:#ce93d8
    style E fill:#c5e1a5
    style F fill:#90caf9
    style G fill:#ffccbc
    style H fill:#ffecb3
    style I fill:#fff9c4
    style J fill:#a5d6a7`,
    relatedTopics: ["permission-groups", "permission-profiles", "paee-authorization"]
  }
];
