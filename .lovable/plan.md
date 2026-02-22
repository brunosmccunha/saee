

## Plano: Criar Documento Descritivo Completo do SAEE para Dissertacao de Mestrado

### Objetivo

Criar um documento academico detalhado (`docs/DESCRITIVO_SAEE_DISSERTACAO.md`) com linguagem formal adequada para uma dissertacao de mestrado, cobrindo todos os aspectos do sistema: objetivo, justificativa, publico-alvo, arquitetura tecnica, design visual, fluxos operacionais, funcionalidades e diferenciais.

### Estrutura do Documento

O documento sera organizado nas seguintes secoes:

---

**1. Introducao e Objetivo do Sistema**
- Definicao do SAEE (Sistema para Atendimento Educacional Especializado)
- Problema que resolve: gestao manual e fragmentada de documentos do AEE em instituicoes de ensino
- Objetivo geral e objetivos especificos
- Fundamentacao legal (Politica Nacional de Educacao Especial)

**2. Publico-Alvo e Perfis de Usuario**
- 8 perfis identificados no sistema: Administrador Geral, Administrador de Grupo, CLAI, Coordenador, Professor, Estudante maior de 18, Estudante menor de 18, Responsavel
- Descricao do papel de cada perfil no fluxo documental
- Tabela comparativa de permissoes por perfil

**3. Arquitetura e Stack Tecnologica**
- Frontend: React 18, TypeScript, Vite, Tailwind CSS, Shadcn/UI (Radix UI)
- Backend: Supabase (PostgreSQL, Auth, Edge Functions em Deno/TypeScript)
- Gerenciamento de estado: TanStack React Query com cache persistente
- Seguranca: Row Level Security (RLS), SECURITY DEFINER em RPCs, hashing SHA-256 para codigos de ativacao
- Deploy: Lovable Cloud com ambientes de teste e producao separados

**4. Identidade Visual e Design**
- Paleta de cores institucional: verde Brasil (#009c3b) como cor primaria
- Suporte a tema claro e escuro (dark mode)
- Design system baseado em Shadcn/UI com componentes Radix UI acessiveis
- Layout responsivo: sidebar colapsavel, adaptacao mobile com menu hamburger
- Tipografia e espacamento consistentes via Tailwind CSS
- Icones do pacote Lucide React

**5. Estrutura Documental do AEE**
- Hierarquia: PAEE -> PEI -> PEA -> RAI
- PAEE (6 modulos): Informacoes educacionais, dados pessoais, familia, escolarizacao previa, escolarizacao na instituicao, autorizacao
- PEI (5 modulos, numerados 7-11): Etapas de elaboracao, componentes curriculares, equipe, caracterizacao, plano de acao
- PEA: Plano de adaptacao por disciplina, preenchido pelo professor
- RAI: Relatorio de acompanhamento com satisfacao, habilidades e progresso

**6. Fluxos Operacionais Detalhados**
- Fluxo de criacao e autorizacao do PAEE (incluindo re-autorizacao aos 18 anos)
- Fluxo de criacao do PEI com periodicidade e alertas
- Fluxo automatico PEA -> RAI (criacao em cascata)
- Hierarquia de periodicidade (PEI >= PEA >= RAI)
- Fluxo de remocao de disciplinas com auditoria
- Fluxo de comentarios e colaboracao entre usuarios
- Fluxo de cadastro com codigos de ativacao (individual e em lote)
- Fluxo de notificacoes e demandas

**7. Funcionalidades do Sistema (por modulo)**
- Dashboard: estatisticas, alertas de autorizacao, prazos, notificacoes
- PAEE/PEI: gestao completa do ciclo documental
- Usuarios: cadastro, ativacao por codigo, vinculos responsavel-estudante, reset de senha
- Grupos de Permissao: grupos, perfis, permissoes granulares (35+ tipos de permissao)
- Cursos: hierarquia Curso -> Periodo -> Turno -> Disciplina -> Professor
- Disciplinas: catalogo, vinculos com cursos e professores
- Relatorios: exportacao PDF (PAEE, PEI, PEA, RAI) e relatorios estatisticos
- Demandas e Prazos: monitoramento de documentos com alertas visuais
- Central de Ajuda: tutoriais, fluxos interativos (Mermaid), glossario
- Configuracoes: perfil, conta, notificacoes, aparencia
- Diagnostico de Permissoes: verificacao pessoal de acessos
- Central de Auditoria: permissoes, acoes (INSERT/UPDATE/DELETE), remocoes de disciplinas
- Notificacoes: autorizacao, atribuicao de PEA/RAI, prazos, comentarios

**8. Seguranca e Controle de Acesso**
- Autenticacao via Supabase Auth com JWT
- Row Level Security em todas as tabelas
- Edge Functions com SECURITY DEFINER para operacoes sensiveis
- Timeout por inatividade (30 minutos)
- Hashing SHA-256 para codigos de ativacao
- Auditoria completa de acoes (audit_logs)
- Separacao de ambientes (teste e producao)

**9. Visoes Consolidadas e Exportacao**
- Visao consolidada do PAEE, PEI, PEA e RAI
- Exportacao em PDF com formatacao profissional (jsPDF + jspdf-autotable)
- Secoes de assinaturas nos documentos

**10. Diferenciais e Contribuicoes**
- Digitalizacao completa do fluxo AEE
- Automacao de criacao de documentos em cascata
- Sistema de alertas e prazos com periodicidade configuravel
- Colaboracao em tempo real via comentarios
- Rastreabilidade total via auditoria
- Acessibilidade (componentes Radix UI com ARIA)

---

### Detalhes Tecnicos de Implementacao

- **Arquivo criado**: `docs/DESCRITIVO_SAEE_DISSERTACAO.md`
- **Formato**: Markdown com estrutura academica (secoes numeradas, tabelas, listas)
- **Extensao estimada**: ~2500-3000 palavras
- **Linguagem**: Formal, adequada para dissertacao de mestrado
- **Conteudo baseado em**: analise direta do codigo-fonte, hooks, componentes, tipos, fluxos e dados de ajuda do sistema

