# SAEE — Sistema para Atendimento Educacional Especializado

## Documento Descritivo para Dissertação de Mestrado

---

## 1. Introdução e Objetivo do Sistema

### 1.1. Contextualização

O Atendimento Educacional Especializado (AEE) é um serviço da educação especial que identifica, elabora e organiza recursos pedagógicos e de acessibilidade para eliminar barreiras à plena participação dos estudantes com deficiência, transtornos globais do desenvolvimento e altas habilidades/superdotação. Esse atendimento é garantido pela Política Nacional de Educação Especial na Perspectiva da Educação Inclusiva (Brasil, 2008) e regulamentado pelo Decreto nº 7.611/2011.

Na prática institucional, o AEE demanda a produção e manutenção de diversos documentos — PAEE, PEI, PEA e RAI — que registram o percurso educacional de cada estudante atendido. Historicamente, essa documentação é gerida de forma manual, em formulários impressos ou planilhas eletrônicas dispersas, o que resulta em fragmentação de informações, dificuldade de acompanhamento de prazos, ausência de rastreabilidade e sobrecarga dos profissionais envolvidos.

### 1.2. Definição do SAEE

O SAEE (Sistema para Atendimento Educacional Especializado) é uma plataforma web desenvolvida para digitalizar, centralizar e automatizar toda a gestão documental do AEE em instituições de ensino. O sistema abrange desde o cadastro inicial do estudante até a emissão de relatórios finais de acompanhamento, oferecendo controle completo do ciclo de vida dos documentos, gerenciamento de prazos, notificações automáticas, controle de acesso granular e auditoria integral de todas as operações realizadas.

### 1.3. Objetivo Geral

Prover uma solução tecnológica que substitua a gestão manual e fragmentada dos documentos do AEE por um fluxo digital integrado, garantindo rastreabilidade, colaboração entre os profissionais envolvidos e conformidade com as exigências legais e institucionais.

### 1.4. Objetivos Específicos

1. Digitalizar os formulários PAEE, PEI, PEA e RAI em módulos estruturados com validação de campos.
2. Automatizar a criação em cascata de documentos derivados (PEI → PEA → RAI).
3. Implementar um sistema de prazos com periodicidade configurável e alertas automáticos.
4. Garantir o fluxo de autorização do PAEE pelo responsável ou estudante maior de idade, incluindo reautorização ao completar 18 anos.
5. Estabelecer controle de acesso baseado em perfis e permissões granulares.
6. Oferecer exportação em PDF com formatação profissional para todos os documentos.
7. Manter auditoria completa de todas as ações realizadas no sistema.

---

## 2. Público-Alvo e Perfis de Usuário

O SAEE foi projetado para atender os seguintes perfis de usuário, cada um com responsabilidades e níveis de acesso específicos dentro do fluxo documental:

### 2.1. Perfis Identificados

| Perfil | Descrição | Papel no Fluxo Documental |
|--------|-----------|---------------------------|
| **Administrador Geral** | Gestor com acesso total ao sistema | Configura grupos, perfis, permissões; acessa todas as funcionalidades sem restrição |
| **Administrador de Grupo** | Gestor restrito a um grupo (campus/unidade) | Gerencia usuários, cursos e documentos dentro do seu grupo institucional |
| **CLAI** | Coordenação Local de Acessibilidade e Inclusão | Responsável pela criação do PAEE, solicitação de autorização e acompanhamento dos PEIs |
| **Coordenador** | Coordenador de curso | Acompanha PEIs dos estudantes do curso; supervisiona prazos e demandas |
| **Professor/Docente** | Profissional de ensino | Preenche PEA (adaptações pedagógicas) e RAI (relatório de acompanhamento) para suas disciplinas |
| **Estudante (≥18 anos)** | Estudante maior de idade | Visualiza seus documentos; autoriza ou recusa o PAEE |
| **Estudante (<18 anos)** | Estudante menor de idade | Visualiza seus documentos; a autorização é responsabilidade do responsável legal |
| **Responsável** | Responsável legal do estudante menor | Recebe notificação e autoriza ou recusa o PAEE em nome do estudante |

### 2.2. Sistema de Permissões

O SAEE implementa um sistema de permissões granulares com mais de 35 tipos de permissão, organizadas em categorias:

- **Acesso aos Menus**: controla a visibilidade de cada item do menu lateral (Dashboard, PAEE/PEI, Usuários, Grupos de Permissão, Cursos, Disciplinas, Relatórios, Demandas e Prazos, Configurações).
- **PAEE e PEI**: criar, editar, excluir e visualizar documentos PAEE e PEI.
- **PEA e RAI**: criar, editar, excluir e visualizar PEA e RAI.
- **Usuários**: criar, editar, excluir e visualizar usuários.
- **Grupos de Permissão**: criar, editar, excluir e visualizar grupos e perfis.
- **Cursos e Disciplinas**: criar, editar, excluir e visualizar cursos e disciplinas.
- **Relatórios**: gerar e visualizar relatórios.
- **Demandas**: criar, editar, excluir e visualizar demandas e prazos.

**Regra fundamental**: membros do perfil "Administração Geral" possuem acesso total a todas as funcionalidades, independentemente das permissões individuais configuradas.

---

## 3. Arquitetura e Stack Tecnológica

### 3.1. Visão Geral da Arquitetura

O SAEE adota uma arquitetura moderna baseada em Single Page Application (SPA) no frontend, com backend como serviço (BaaS) provido pelo Supabase. Essa abordagem permite desenvolvimento ágil, escalabilidade automática e segurança integrada ao nível do banco de dados.

### 3.2. Frontend

| Tecnologia | Versão | Função |
|------------|--------|--------|
| **React** | 18.3 | Biblioteca para construção da interface de usuário com componentes reativos |
| **TypeScript** | — | Tipagem estática para maior segurança e manutenibilidade do código |
| **Vite** | — | Ferramenta de build com Hot Module Replacement (HMR) para desenvolvimento rápido |
| **Tailwind CSS** | — | Framework CSS utilitário para estilização consistente e responsiva |
| **Shadcn/UI** | — | Coleção de componentes acessíveis construídos sobre Radix UI |
| **Radix UI** | — | Primitivos de interface acessíveis (WAI-ARIA) sem estilização opinativa |
| **TanStack React Query** | 5.x | Gerenciamento de estado assíncrono com cache persistente e sincronização automática |
| **React Router DOM** | 6.x | Roteamento declarativo com proteção de rotas por autenticação e permissão |
| **Lucide React** | — | Biblioteca de ícones SVG consistentes |
| **Recharts** | — | Biblioteca de gráficos para relatórios estatísticos |
| **jsPDF + jspdf-autotable** | — | Geração de documentos PDF no lado do cliente |
| **Mermaid** | 10.x | Renderização de diagramas de fluxo na Central de Ajuda |
| **Framer Motion** | — | Animações e transições de interface |

### 3.3. Backend (Supabase)

| Componente | Função |
|------------|--------|
| **PostgreSQL** | Banco de dados relacional com Row Level Security (RLS) em todas as tabelas |
| **Supabase Auth** | Autenticação baseada em JWT com suporte a email/senha |
| **Edge Functions (Deno/TypeScript)** | Funções serverless para operações sensíveis (criação de usuários, reset de senha, autorização, sincronização) |
| **Realtime** | Atualizações em tempo real via WebSocket para notificações |
| **Storage** | Armazenamento de arquivos (uploads de documentos) |

### 3.4. Edge Functions Implementadas

O SAEE possui 15 Edge Functions para operações que exigem privilégios elevados ou lógica de negócio complexa:

1. `create-user` — Criação de usuário com registro em `auth.users` e `public.users`
2. `reset-user-password` — Redefinição de senha administrativa
3. `request-password-recovery` — Solicitação de recuperação de senha
4. `generate-activation-code` — Geração de código de ativação individual
5. `batch-generate-codes` — Geração de códigos de ativação em lote
6. `activate-account` — Ativação de conta por código com hash SHA-256
7. `send-authorization-request` — Envio de solicitação de autorização do PAEE
8. `respond-authorization` — Registro da resposta de autorização
9. `confirm-authorization-response` — Confirmação da resposta pelo CLAI
10. `cancel-authorization-request` — Cancelamento de solicitação pendente
11. `reforward-authorization` — Reencaminhamento de autorização (reautorização aos 18 anos)
12. `initial-setup` — Configuração inicial do sistema (primeiro acesso)
13. `sync-user-ids` — Sincronização de IDs entre `auth.users` e `public.users`
14. `recover-deleted-users` — Recuperação de usuários excluídos
15. `archive-old-notifications` — Arquivamento automático de notificações antigas

### 3.5. Gerenciamento de Estado

O sistema utiliza TanStack React Query com as seguintes configurações:

- **Cache persistente** via `query-sync-storage-persister`, mantendo dados no `localStorage` para carregamento instantâneo em visitas subsequentes.
- **Stale time** configurado para evitar requisições desnecessárias.
- **Invalidação seletiva** de queries após mutações, garantindo dados atualizados sem recarregar a página.

### 3.6. Infraestrutura e Deploy

O SAEE é hospedado no Lovable Cloud com separação de ambientes:

- **Ambiente de Teste**: para desenvolvimento e validação de alterações.
- **Ambiente de Produção (Live)**: servindo usuários reais, com dados isolados do ambiente de teste.
- **Publicação (deploy)**: processo controlado que migra código e esquema do teste para produção.

---

## 4. Identidade Visual e Design

### 4.1. Paleta de Cores

O SAEE adota uma identidade visual institucional baseada no verde Brasil como cor primária:

| Token | Valor HSL | Hex Aproximado | Uso |
|-------|-----------|----------------|-----|
| `--primary` | `142 100% 30.6%` | `#009c3b` | Botões principais, links, elementos de destaque |
| `--background` | `0 0% 100%` | `#ffffff` | Fundo da aplicação (tema claro) |
| `--foreground` | `222.2 84% 4.9%` | `#0a0f1a` | Texto principal |
| `--destructive` | `0 84.2% 60.2%` | `#ef4444` | Ações destrutivas, alertas de erro |
| `--muted` | `210 40% 96.1%` | `#f1f5f9` | Fundos secundários, elementos desabilitados |

### 4.2. Suporte a Tema Escuro (Dark Mode)

O sistema oferece suporte completo a tema escuro, com inversão automática de todas as variáveis CSS. O usuário pode alternar entre tema claro e escuro na página de Configurações (aba Aparência). A preferência é persistida no `localStorage`.

### 4.3. Layout e Responsividade

- **Sidebar colapsável**: menu lateral que pode ser recolhido para maximizar a área de conteúdo, exibindo apenas ícones quando colapsado.
- **Adaptação mobile**: em dispositivos móveis, o sidebar é substituído por um menu hamburger com overlay.
- **Grid responsivo**: layouts de grade que se adaptam automaticamente entre 1, 2 e 3 colunas conforme a largura da tela.

### 4.4. Design System

O SAEE utiliza o Shadcn/UI como base do design system, construído sobre os primitivos acessíveis do Radix UI. Todos os componentes seguem as diretrizes WAI-ARIA para acessibilidade, incluindo:

- Navegação por teclado em todos os elementos interativos.
- Atributos `aria-label`, `aria-describedby` e `role` nos componentes.
- Foco visível com indicador de anel (`focus-visible`).
- Contraste de cores adequado para leitura.

### 4.5. Iconografia

O sistema utiliza a biblioteca Lucide React, que oferece ícones SVG consistentes em estilo *outline*. Os ícones são utilizados em botões, itens de menu, indicadores de status e alertas.

---

## 5. Estrutura Documental do AEE

### 5.1. Hierarquia de Documentos

O SAEE organiza os documentos do AEE em uma hierarquia de quatro níveis:

```
PAEE (Plano de Atendimento Educacional Especializado)
 └── PEI (Plano Educacional Individualizado)
      └── PEA (Plano de Ensino Adaptado)
           └── RAI (Relatório de Acompanhamento Individualizado)
```

Cada nível possui uma relação de dependência com o anterior: o PEI só pode ser criado após autorização do PAEE; o PEA é gerado automaticamente a partir da seleção de disciplinas no PEI; e o RAI é criado automaticamente quando o PEA é concluído.

### 5.2. PAEE — Plano de Atendimento Educacional Especializado

O PAEE é o documento raiz, composto por **6 módulos**:

| Módulo | Título | Conteúdo |
|--------|--------|----------|
| 1 | Informações Educacionais | Dados de matrícula, curso, período, turno |
| 2 | Dados Pessoais do Estudante | Nome completo, data de nascimento, documentos, contato |
| 3 | Dados da Família | Responsáveis, composição familiar, informações de saúde |
| 4 | Escolarização Prévia | Histórico escolar anterior à instituição atual |
| 5 | Escolarização na Instituição | Percurso na instituição atual, observações pedagógicas |
| 6 | Termo de Autorização | Solicitação e registro de autorização do responsável ou estudante |

### 5.3. PEI — Plano Educacional Individualizado

O PEI é criado após autorização do PAEE e contém **5 módulos** (numerados 7 a 11):

| Módulo | Título | Conteúdo |
|--------|--------|----------|
| 7 | Etapas para Elaboração | Planejamento inicial, coordenador responsável, periodicidade |
| 8 | Componentes Curriculares | Seleção de disciplinas que necessitam adaptação, período letivo |
| 9 | Equipe de Elaboração | Profissionais envolvidos na construção do PEI |
| 10 | Caracterização do Estudante | Avaliação pedagógica detalhada do estudante |
| 11 | Plano de Ação | Objetivos, estratégias, recursos e cronograma |

### 5.4. PEA — Plano de Ensino Adaptado

O PEA é gerado **automaticamente** para cada disciplina selecionada no Módulo 8 do PEI. É preenchido pelo **professor** responsável pela disciplina e contém as adaptações pedagógicas específicas: objetivos adaptados, metodologias, recursos e critérios de avaliação.

### 5.5. RAI — Relatório de Acompanhamento Individualizado

O RAI é gerado **automaticamente** quando o PEA é marcado como concluído. Também preenchido pelo professor, registra os resultados do acompanhamento: níveis de satisfação (estudante e professor), aprendizado alcançado, habilidades desenvolvidas, relacionamentos interpessoais e considerações finais.

---

## 6. Fluxos Operacionais

### 6.1. Fluxo de Criação e Autorização do PAEE

1. O CLAI ou Administrador acessa a página PAEE/PEI e inicia a criação de um novo PAEE.
2. O sistema verifica se o estudante é menor de 18 anos. Em caso afirmativo, exige que um responsável legal esteja previamente cadastrado e vinculado.
3. O PAEE é criado com status "Em elaboração".
4. O CLAI preenche os Módulos 1 a 5 com os dados do estudante.
5. Ao acessar o Módulo 6, o CLAI solicita autorização.
6. O sistema envia notificação ao autorizador: o próprio estudante (se maior de 18) ou o responsável legal (se menor).
7. O autorizador acessa o sistema, visualiza os dados do PAEE e registra sua decisão (autorizar ou recusar), preenchendo nome completo, CPF, assinatura digital e observações.
8. A resposta é processada por uma Edge Function (`respond-authorization`).
9. O CLAI recebe notificação da resposta e confirma a decisão.
10. Se autorizado, o PAEE passa ao status "Ativo" e permite a criação de PEIs.
11. Se recusado, o sistema gera uma Declaração de Recusa em PDF.

**Reautorização aos 18 anos**: quando um estudante que foi autorizado por responsável completa 18 anos, o sistema alerta o CLAI para reencaminhar a autorização ao próprio estudante, garantindo conformidade legal.

### 6.2. Fluxo de Criação do PEI com Periodicidade

1. O CLAI cria o PEI vinculado ao PAEE ativo, definindo coordenador, curso, período e periodicidade (mensal, bimestral, trimestral, semestral ou anual).
2. O sistema calcula automaticamente a data da próxima avaliação com base na periodicidade selecionada.
3. Um alerta é inserido na tabela `deadline_alerts` via trigger do banco de dados.
4. O PEI aparece na página "Demandas e Prazos" com contagem regressiva.
5. Os Módulos 7 a 11 são preenchidos progressivamente.

### 6.3. Fluxo Automático PEA → RAI (Criação em Cascata)

1. No Módulo 8 do PEI, o CLAI seleciona as disciplinas que necessitam de adaptação.
2. Para cada disciplina selecionada, o sistema cria automaticamente um PEA vinculado ao professor responsável.
3. O professor recebe notificação de que um PEA foi atribuído.
4. O professor preenche o PEA com as adaptações pedagógicas e define a periodicidade (respeitando a regra: periodicidade do PEA ≤ periodicidade do PEI).
5. Ao concluir o PEA, o sistema cria automaticamente um RAI, herdando a periodicidade do PEA.
6. O professor preenche o RAI com o relatório de acompanhamento.

**Regra de periodicidade hierárquica**: PEI ≥ PEA ≥ RAI. Isto é, a periodicidade de revisão do PEA não pode ser maior que a do PEI, e a do RAI não pode ser maior que a do PEA.

### 6.4. Fluxo de Remoção de Disciplinas com Auditoria

Quando uma disciplina é removida de um PEI, o sistema:

1. Registra o motivo da remoção informado pelo CLAI.
2. Armazena um snapshot completo do PEA e RAI associados antes da exclusão.
3. Grava o registro na tabela de histórico de remoções, incluindo dados do editor, data e justificativa.
4. A ação fica disponível para consulta na Central de Auditoria (aba Remoções).

### 6.5. Fluxo de Cadastro com Códigos de Ativação

1. O administrador cadastra o usuário informando nome, email, tipo (estudante, docente, responsável, técnico) e identificador (matrícula ou SIAPE).
2. O sistema cria o registro na tabela `users` sem credenciais de acesso.
3. O administrador gera um código de ativação (individual ou em lote para múltiplos usuários).
4. O código é gerado aleatoriamente e armazenado com hash SHA-256 — o código em texto plano não é persistido.
5. O código é exibido ao administrador uma única vez para distribuição ao usuário.
6. O usuário acessa a tela de ativação, informa email, código de ativação e define sua senha.
7. A Edge Function `activate-account` valida o hash, cria as credenciais em `auth.users` e ativa a conta.

### 6.6. Fluxo de Notificações

O sistema dispara notificações automáticas nos seguintes eventos:

- Solicitação de autorização de PAEE enviada ao responsável/estudante.
- Resposta de autorização recebida pelo CLAI.
- PEA atribuído a um professor.
- RAI criado automaticamente após conclusão de PEA.
- Documento próximo do vencimento (conforme dias de aviso antecipado configurados).
- Disciplina removida de um PEI.
- Comentário adicionado a um documento.
- Necessidade de reautorização (estudante completou 18 anos).

---

## 7. Funcionalidades do Sistema

### 7.1. Dashboard

Painel principal com visão geral do sistema:
- Cards de estatísticas clicáveis: PAEEs ativos, PEIs em andamento, total de usuários, cursos cadastrados.
- Alertas de autorizações pendentes de resposta.
- Alertas de prazos (documentos vencendo em 7 dias ou já vencidos), com indicadores visuais por urgência.
- Códigos de ativação pendentes de uso (visível para administradores).
- Notificações recentes com acesso direto ao documento relacionado.

### 7.2. PAEE/PEI

Gestão completa do ciclo documental:
- Listagem de estudantes com PAEE, com filtros por nome, status e período.
- Visualização detalhada do PAEE com acesso aos módulos.
- Barra de progresso indicando módulos preenchidos.
- Navegação sequencial entre módulos com salvamento automático.
- Lista de PEIs por estudante, organizados por período letivo.
- Acesso aos PEAs e RAIs vinculados a cada PEI.

### 7.3. Visões Consolidadas

O sistema oferece visão consolidada para cada tipo de documento (PAEE, PEI, PEA e RAI), reunindo todas as informações dos módulos em formato de documento unificado, com:
- Cabeçalho institucional com dados do estudante.
- Conteúdo completo de todos os módulos.
- Seção de assinaturas.
- Seção de comentários.
- Botão de exportação para PDF com formatação profissional.

### 7.4. Gestão de Usuários

- Listagem com filtros por nome, tipo, status e identificador.
- Cadastro de novos usuários com definição de tipo e vínculo institucional.
- Geração de códigos de ativação (individual e em lote).
- Reset de senha administrativo.
- Desativação e reativação de contas.
- Vinculação de responsáveis a estudantes menores de idade.
- Gestão de vínculos (bonds) entre usuários e cursos/turnos.
- Recuperação de usuários excluídos.

### 7.5. Grupos de Permissão

Estrutura hierárquica de controle de acesso:
- **Grupos**: representam unidades institucionais (campus, unidades, departamentos).
- **Perfis**: representam papéis dentro de cada grupo (CLAI, Coordenador, Professor, Estudante, etc.).
- **Permissões**: atribuídas a cada perfil de forma granular.
- **Associação de Usuários**: usuários são vinculados a perfis, herdando suas permissões.
- Adição individual ou em lote de usuários a perfis.

### 7.6. Cursos e Disciplinas

**Cursos**:
- Cadastro com definição de nível, formação e coordenador.
- Estrutura hierárquica: Curso → Período → Turno → Disciplina → Professor.
- Visualização em árvore com adição rápida de períodos, turnos, disciplinas e professores.
- Atribuição em massa de professores a disciplinas.
- Vinculação com grupo institucional.

**Disciplinas**:
- Catálogo de disciplinas com nome e descrição.
- Vinculação a múltiplos cursos e períodos.
- Visualização de professores e estudantes PAEE por disciplina.

### 7.7. Relatórios

**Exportação de Documentos (PDF)**:
- Seleção do tipo de documento (PAEE, PEI, PEA, RAI).
- Busca por estudante.
- Geração de PDF com formatação profissional utilizando jsPDF e jspdf-autotable.
- Seções de assinaturas nos documentos.

**Relatórios Estatísticos**:
- Total de PAEEs por status.
- Total de PEIs por curso.
- Distribuição por período letivo.
- Gráficos de evolução temporal (Recharts).
- Indicadores de conclusão e pendência.

### 7.8. Demandas e Prazos

Central de monitoramento de documentos com prazos:
- Filtros por tipo de documento (PEI, PEA, RAI).
- Abas: Todos, PEIs, PEAs, RAIs, Vencidos.
- Indicadores visuais de urgência: vermelho (vencidos ou ≤ 3 dias), amarelo (≤ 7 dias).
- Busca por nome de estudante.
- Clique para acesso direto ao documento.
- Visibilidade conforme perfil: administradores veem todos; coordenadores veem do curso; professores veem suas disciplinas.

### 7.9. Central de Ajuda

**Tutoriais**: biblioteca de guias passo a passo organizados em 7 categorias (Dashboard, PAEE/PEI/PEA/RAI, Gestão de Usuários, Grupos e Permissões, Cursos e Disciplinas, Relatórios, Configurações). Cada tutorial inclui pré-requisitos, passos detalhados, dicas e tópicos relacionados.

**Fluxos do Sistema**: diagramas de processo renderizados com Mermaid, ilustrando os fluxos operacionais do sistema. Cada diagrama inclui legenda de cores, exemplos práticos e tópicos relacionados.

**Glossário**: definições dos termos técnicos e siglas utilizados no sistema (AEE, PAEE, PEI, PEA, RAI, CLAI, entre outros).

### 7.10. Configurações

Organizado em 4 abas:
- **Perfil**: edição do nome de exibição do usuário.
- **Conta**: alteração de senha e visualização/encerramento de sessões ativas.
- **Notificações**: preferências de recebimento por tipo de notificação.
- **Aparência**: alternância entre tema claro e escuro.

### 7.11. Diagnóstico de Permissões

Ferramenta de autodiagnóstico que permite ao usuário verificar:
- Seus perfis e grupos associados.
- Flags de administração (System Admin, Administração Geral).
- Permissões ativas agrupadas por categoria.
- Teste interativo de permissões específicas.
- Dados brutos da API para debug.
- Botão para forçar atualização do cache de permissões.

### 7.12. Central de Auditoria

Disponível apenas para administradores, organizada em 3 abas:

**Aba Permissões**: auditoria do cache de permissões de todos os usuários. Exibe cards de estatísticas (total, saudáveis, com inconsistências, sem cache), com opções de sincronização individual ou em lote e exportação para CSV/JSON.

**Aba Ações**: registro completo de INSERT, UPDATE e DELETE em todas as tabelas do sistema. Filtros por tabela, tipo de ação e email do usuário. Visualização dos dados anteriores e novos em formato JSON.

**Aba Remoções**: histórico específico de disciplinas removidas de PEIs, incluindo motivo da remoção, snapshot do PEA e RAI removidos, e impacto nos documentos associados. Exportação para CSV.

### 7.13. Notificações

Painel de gerenciamento de notificações recebidas:
- Abas: Todas, Não Lidas, Lidas, Últimos 30 dias, Arquivadas.
- Marcar todas como lidas.
- Arquivar/desarquivar individualmente.
- Clique para acesso direto ao documento relacionado.
- Contador de não lidas no ícone do sino no cabeçalho.

---

## 8. Segurança e Controle de Acesso

### 8.1. Autenticação

- Autenticação via Supabase Auth com tokens JWT.
- Sessão persistida no `localStorage` com chave `saee-auth-session`.
- Auto-refresh de tokens para manter sessões ativas.
- Detecção automática de sessão na URL (para fluxos de recuperação de senha).

### 8.2. Row Level Security (RLS)

Todas as tabelas do banco de dados possuem Row Level Security habilitada. O PostgreSQL opera em modo *deny-by-default*: sem uma política explícita, nenhum dado é acessível. As políticas são definidas para cada operação (SELECT, INSERT, UPDATE, DELETE) com base no `auth.uid()` do usuário autenticado.

### 8.3. Edge Functions com SECURITY DEFINER

Operações sensíveis (criação de usuários, reset de senha, ativação de conta, autorização) são executadas por Edge Functions que invocam RPCs com `SECURITY DEFINER`, garantindo que a lógica de negócio execute com privilégios elevados de forma controlada, sem expor as permissões ao cliente.

### 8.4. Timeout por Inatividade

O sistema implementa desconexão automática após **30 minutos** de inatividade. Um aviso é exibido **2 minutos** antes do encerramento, permitindo que o usuário estenda a sessão com qualquer interação.

### 8.5. Hashing de Códigos de Ativação

Os códigos de ativação são armazenados exclusivamente em formato de hash SHA-256. O código em texto plano é exibido ao administrador uma única vez no momento da geração e jamais é persistido no banco de dados, impedindo sua recuperação posterior.

### 8.6. Auditoria

A tabela `audit_logs` registra automaticamente todas as operações de INSERT, UPDATE e DELETE nas tabelas do sistema, armazenando:
- Identificador do usuário e email.
- Nome da tabela e ID do registro afetado.
- Tipo de ação (INSERT, UPDATE, DELETE).
- Dados anteriores (`old_data`) e novos (`new_data`) em formato JSON.
- Timestamp da operação.

### 8.7. Separação de Ambientes

O sistema opera com dois ambientes completamente isolados:
- **Teste**: utilizado para desenvolvimento e validação.
- **Produção (Live)**: servindo usuários reais.
- Os dados não são sincronizados entre ambientes, garantindo que operações de teste não afetem o ambiente de produção.

---

## 9. Exportação e Documentos PDF

O SAEE gera documentos PDF com formatação profissional utilizando as bibliotecas jsPDF e jspdf-autotable. Os documentos exportáveis incluem:

- **PAEE completo**: reunindo os 6 módulos com dados do estudante, família, escolarização e termo de autorização.
- **PEI completo**: módulos 7 a 11 com planejamento educacional, equipe e plano de ação.
- **PEA por disciplina**: adaptações pedagógicas definidas pelo professor.
- **RAI por disciplina**: relatório de acompanhamento com satisfação e habilidades.
- **Declaração de Recusa**: documento gerado quando a autorização do PAEE é negada.

Todos os documentos incluem cabeçalho institucional, dados do estudante, conteúdo dos módulos e seção de assinaturas.

---

## 10. Diferenciais e Contribuições

### 10.1. Digitalização Completa do Fluxo AEE

O SAEE substitui integralmente os formulários em papel e planilhas dispersas por um fluxo digital integrado, eliminando a fragmentação de informações e garantindo que todos os dados estejam centralizados e acessíveis.

### 10.2. Automação de Documentos em Cascata

A criação automática de PEAs a partir da seleção de disciplinas no PEI, e de RAIs a partir da conclusão dos PEAs, elimina o trabalho manual de criação de documentos derivados e garante a consistência entre eles.

### 10.3. Sistema de Alertas e Prazos

A periodicidade configurável (mensal, bimestral, trimestral, semestral, anual) com cálculo automático de datas de vencimento e alertas visuais por urgência garante que nenhum documento fique sem acompanhamento dentro do prazo institucional.

### 10.4. Colaboração via Comentários

O sistema de comentários em documentos permite que múltiplos profissionais (CLAI, coordenadores, professores) dialoguem sobre o acompanhamento do estudante diretamente no contexto do documento, com notificações automáticas.

### 10.5. Rastreabilidade Total

A auditoria automática de todas as ações (inserções, alterações e exclusões), com registro de dados anteriores e novos, garante rastreabilidade completa para fins de prestação de contas e conformidade institucional.

### 10.6. Acessibilidade

A utilização de componentes Radix UI com suporte completo a WAI-ARIA garante que o sistema seja utilizável por pessoas com deficiência visual ou motora, com navegação completa por teclado e compatibilidade com leitores de tela.

### 10.7. Controle de Acesso Granular

O sistema de permissões com mais de 35 tipos, organizadas em categorias e atribuídas por perfil, permite que cada instituição configure o nível de acesso de forma precisa, atendendo diferentes estruturas organizacionais.

---

## Referências Técnicas

- **URL de Produção**: https://saee.lovable.app
- **Repositório**: Projeto Lovable com controle de versão integrado
- **Banco de Dados**: Supabase PostgreSQL (instância `iecczpuwbxwhysgwwngd`)
- **Licença**: Proprietary
- **Data de referência deste documento**: Fevereiro de 2026
