# 📊 MAPEAMENTO COMPLETO DE TIPOS DE USUÁRIO E PERMISSÕES

## Objetivo
Este documento mapeia **todos os tipos de usuário** do sistema, documentando:
- Características de cada perfil
- Telas que cada um deve acessar
- Operações permitidas (CRUD)
- Escopo de visibilidade de dados
- Casos de teste específicos para validação de RLS

---

## 🎭 TIPOS DE USUÁRIO NO SISTEMA

### Baseado na estrutura atual:

1. **Tipos de Usuário** (campo `type` na tabela `users`):
   - Estudante
   - Docente
   - Responsável
   - Técnico Administrativo em Educação

2. **Perfis de Acesso** (tabela `profiles` por grupo):
   - Administração Geral (global, protegido)
   - Administradores (por grupo)
   - CLAI (Coordenação Local de Atendimento Inclusivo)
   - Coordenadores (de curso)
   - Professores
   - Estudante
   - Responsável

3. **Flags Especiais**:
   - `is_system_admin` (super admin global)
   - `is_administracao_geral` (membro do grupo Administração Geral)

---

## 📋 MATRIZ DE PERMISSÕES POR PERFIL

### 1️⃣ ADMINISTRAÇÃO GERAL
**Tipo:** Staff (Técnico Administrativo em Educação)  
**Escopo:** Sistema inteiro (todos os grupos)  
**Características:** Grupo protegido, não pode ser deletado

#### ✅ Telas Acessíveis:
- 🏠 **Dashboard** - Visão global de todos os grupos
- 👥 **Usuários** - TODOS os usuários do sistema
- 🔐 **Grupos de Permissão** - Gerenciar todos os grupos e perfis
- 🎓 **Cursos** - TODOS os cursos de todos os grupos
- 📚 **Disciplinas** - TODAS as disciplinas
- 📝 **PEIs/PAEEs** - Todos os planos educacionais
- 🔧 **Módulos PEI** - Acesso completo a todos os módulos
- 📊 **Relatórios** - Todos os relatórios do sistema
- 📋 **Demandas** - Todas as demandas
- ⚙️ **Configurações** - Configurações globais
- 🔍 **Diagnóstico** - Ferramentas de diagnóstico de permissões
- 👤 **Perfil** - Gerenciar próprio perfil
- 🔔 **Códigos de Ativação** - Gerenciar ativação de contas

#### 🔓 Permissões (tem TODAS):
```typescript
- view_dashboard, menu_dashboard
- add_user, edit_user, delete_user, view_user, menu_users
- add_group, edit_group, delete_group, view_group, menu_groups
- add_course, edit_course, delete_course, view_course, menu_courses
- menu_disciplines
- add_pei, edit_pei, delete_pei, view_pei, menu_pei
- add_paee, edit_paee, delete_paee, view_paee
- add_pea, edit_pea, delete_pea, view_pea
- add_rai, edit_rai, delete_rai, view_rai
- view_pei_module, menu_pei_modules
- generate_report, view_report, menu_reports
- add_demand, edit_demand, delete_demand, view_demand, menu_demands
- menu_settings
```

#### 🧪 Casos de Teste:
1. **Acesso cross-group:** Deve ver usuários, cursos e PEIs de João Pessoa E Campina Grande
2. **Operações de escrita:** Criar/editar/deletar em qualquer grupo
3. **Gerenciar outros admins:** Adicionar/remover usuários do próprio grupo Admin Geral
4. **Logs de auditoria:** Todas ações devem ser logadas em `audit_logs`
5. **Override de permissões:** Ter acesso mesmo sem permissões específicas (bypass via flag)

---

### 2️⃣ ADMINISTRADOR DE GRUPO (ex: Admin de João Pessoa)
**Tipo:** Staff (Técnico Administrativo em Educação)  
**Escopo:** Apenas o grupo específico (ex: João Pessoa)  
**Características:** Acesso total dentro do grupo, isolado de outros grupos

#### ✅ Telas Acessíveis:
- 🏠 **Dashboard** - Dados apenas do SEU grupo
- 👥 **Usuários** - Apenas usuários do grupo
- 🔐 **Grupos de Permissão** - Apenas perfis do SEU grupo
- 🎓 **Cursos** - Apenas cursos do grupo
- 📚 **Disciplinas** - Apenas disciplinas do grupo
- 📝 **PEIs/PAEEs** - Apenas do grupo
- 🔧 **Módulos PEI** - Estudantes do grupo
- 📊 **Relatórios** - Apenas dados do grupo
- 📋 **Demandas** - Apenas do grupo
- ⚙️ **Configurações** - Próprias configurações
- 👤 **Perfil** - Gerenciar próprio perfil

#### 🔓 Permissões:
```typescript
- view_dashboard, menu_dashboard
- add_user, edit_user, delete_user, view_user, menu_users
- add_group, edit_group, view_group, menu_groups (apenas seu grupo)
- add_course, edit_course, delete_course, view_course, menu_courses
- menu_disciplines
- add_pei, edit_pei, delete_pei, view_pei, menu_pei
- add_paee, edit_paee, delete_paee, view_paee
- add_pea, edit_pea, delete_pea, view_pea
- add_rai, edit_rai, delete_rai, view_rai
- view_pei_module, menu_pei_modules
- generate_report, view_report, menu_reports
- add_demand, edit_demand, delete_demand, view_demand, menu_demands
- menu_settings
```

#### 🧪 Casos de Teste:
1. **Isolamento de grupo:** NÃO deve ver dados de Campina Grande se for admin de JP
2. **Usuários do grupo:** Deve ver TODOS os usuários do grupo (estudantes, docentes, coord, etc)
3. **Gerenciar perfis:** Pode adicionar usuários aos perfis do SEU grupo
4. **Não deletar grupo:** Não deve conseguir deletar o próprio grupo
5. **RLS em joins:** Queries que fazem JOIN com `users`, `courses`, etc devem respeitar group_id
6. **Criar cursos:** Deve conseguir criar cursos apenas no SEU grupo

---

### 3️⃣ CLAI (Coordenação Local de Atendimento Inclusivo)
**Tipo:** Staff (Técnico Administrativo em Educação)  
**Escopo:** Grupo específico, foco em educação inclusiva  
**Características:** Acesso completo a PEIs, PAEEs, PEAs e RAIs do grupo

#### ✅ Telas Acessíveis:
- 🏠 **Dashboard** - Visão do grupo com foco em inclusão
- 👥 **Usuários** - Apenas para visualizar estudantes PAEE
- 🎓 **Cursos** - Visualizar cursos relacionados
- 📚 **Disciplinas** - Visualizar disciplinas
- 📝 **PEIs/PAEEs** - GERENCIAR todos do grupo
- 🔧 **Módulos PEI** - Preencher/editar módulos
- 📊 **Relatórios** - Gerar relatórios de inclusão
- 📋 **Demandas** - Gerenciar demandas relacionadas
- ⚙️ **Configurações** - Próprias configurações
- 👤 **Perfil** - Gerenciar próprio perfil

#### 🔓 Permissões:
```typescript
- view_dashboard, menu_dashboard
- view_user, menu_users (apenas visualização)
- view_course, menu_courses
- menu_disciplines
- add_pei, edit_pei, delete_pei, view_pei, menu_pei
- add_paee, edit_paee, delete_paee, view_paee
- add_pea, edit_pea, delete_pea, view_pea
- add_rai, edit_rai, delete_rai, view_rai
- view_pei_module
- generate_report, view_report, menu_reports
- add_demand, edit_demand, delete_demand, view_demand, menu_demands
- menu_settings
```

#### 🧪 Casos de Teste:
1. **Acesso a PAEEs:** Deve ver TODOS os estudantes PAEE do grupo
2. **Criar PEI:** Deve conseguir criar PEI para qualquer estudante do grupo
3. **Editar módulos:** Deve conseguir preencher qualquer módulo de PEI/PAEE
4. **Não criar usuários:** NÃO deve conseguir criar novos usuários
5. **Relatórios específicos:** Deve gerar relatórios de estudantes com PEI/PAEE
6. **Gerenciar autorizações:** Processar solicitações de autorização de PAEE

---

### 4️⃣ COORDENADOR DE CURSO
**Tipo:** Staff ou Docente  
**Escopo:** Apenas os cursos que coordena  
**Características:** Vinculado via `courses.coordenador_id`

#### ✅ Telas Acessíveis:
- 🏠 **Dashboard** - Dados dos SEUS cursos
- 🎓 **Cursos** - Apenas cursos que coordena
- 📚 **Disciplinas** - Disciplinas dos seus cursos
- 📝 **PEIs/PAEEs** - Estudantes matriculados nos seus cursos
- 🔧 **Módulos PEI** - Visualizar módulos dos estudantes
- 📊 **Relatórios** - Relatórios dos seus cursos
- ⚙️ **Configurações** - Próprias configurações
- 👤 **Perfil** - Gerenciar próprio perfil

#### 🔓 Permissões:
```typescript
- view_dashboard, menu_dashboard
- view_course, menu_courses
- edit_course (apenas seus cursos)
- edit_pei, view_pei, menu_pei (apenas dos seus cursos)
- view_paee
- view_pei_module
- generate_report, view_report, menu_reports
```

#### 🧪 Casos de Teste:
1. **Ver apenas seus cursos:** Se coordena "Eng. da Computação", NÃO deve ver "Medicina"
2. **Estudantes dos cursos:** Deve ver estudantes matriculados nos cursos que coordena
3. **PEIs relacionados:** Deve ver PEIs de estudantes dos seus cursos
4. **Não editar outros cursos:** NÃO deve editar cursos que não coordena
5. **Múltiplos cursos:** Se coordena 2 cursos, deve ver ambos
6. **Adicionar disciplinas:** Deve poder adicionar disciplinas aos seus cursos
7. **Gerenciar períodos:** Deve gerenciar períodos/semestres dos seus cursos

---

### 5️⃣ PROFESSOR/DOCENTE
**Tipo:** Docente  
**Escopo:** Apenas disciplinas que leciona  
**Características:** Vinculado via `user_disciplines`

#### ✅ Telas Acessíveis:
- 🏠 **Dashboard** - Dados das SUAS disciplinas
- 📚 **Disciplinas** - Apenas que leciona
- 📝 **PEIs/PAEEs** - Estudantes das suas disciplinas
- 🔧 **Módulos PEI** - Preencher PEAs e RAIs
- 📊 **Relatórios** - Das suas disciplinas
- ⚙️ **Configurações** - Próprias configurações
- 👤 **Perfil** - Gerenciar próprio perfil

#### 🔓 Permissões:
```typescript
- view_dashboard, menu_dashboard
- menu_disciplines
- view_pei, menu_pei
- view_paee
- add_pea, edit_pea, view_pea (das suas disciplinas)
- add_rai, edit_rai, view_rai (das suas disciplinas)
- view_pei_module, menu_pei_modules
- view_course
- generate_report, view_report, menu_reports
```

#### 🧪 Casos de Teste:
1. **Ver apenas suas disciplinas:** Se leciona "Cálculo I", NÃO deve ver "História"
2. **Estudantes matriculados:** Deve ver lista de alunos matriculados na sua disciplina
3. **Criar PEA:** Deve criar PEA para suas disciplinas
4. **Criar RAI:** Deve criar RAI para avaliar estudantes
5. **Não ver outras turmas:** Se há 3 turnos de "Cálculo I", deve ver apenas o SEU
6. **Professor substituto:** Deve ter mesmo acesso que titular
7. **Vincular a múltiplas disciplinas:** Um professor pode lecionar várias disciplinas

---

### 6️⃣ ESTUDANTE
**Tipo:** Estudante  
**Escopo:** Apenas os próprios dados  
**Características:** Acesso limitado, apenas visualização

#### ✅ Telas Acessíveis:
- 🏠 **Dashboard** - Visão pessoal (seus dados)
- 📝 **PEIs/PAEEs** - Apenas o SEU próprio (se tiver)
- ⚙️ **Configurações** - Próprias configurações
- 👤 **Perfil** - Gerenciar próprio perfil

#### 🔓 Permissões:
```typescript
- menu_dashboard
- view_pei
- view_paee
- menu_settings
```

#### 🧪 Casos de Teste:
1. **Ver apenas próprio PEI:** NÃO deve ver PEIs de outros estudantes
2. **Sem edição:** NÃO deve conseguir editar nenhum dado
3. **Dashboard limitado:** Deve ver apenas estatísticas pessoais
4. **Sem acesso a listas:** NÃO deve ver lista de usuários, cursos, disciplinas
5. **Estudante menor de idade:** Se menor de 18, deve ter `responsible_id` preenchido
6. **Múltiplos vínculos:** Estudante pode estar em múltiplos cursos/turnos

---

### 7️⃣ RESPONSÁVEL (Guardião)
**Tipo:** Responsável  
**Escopo:** Apenas estudantes menores sob sua responsabilidade  
**Características:** Vinculado via `users.responsible_id`

#### ✅ Telas Acessíveis:
- 🏠 **Dashboard** - Dados dos estudantes sob responsabilidade
- 📝 **PEIs/PAEEs** - Apenas dos seus tutorados
- 🔔 **Autorizações** - Autorizar/recusar PAEEs
- ⚙️ **Configurações** - Próprias configurações
- 👤 **Perfil** - Gerenciar próprio perfil

#### 🔓 Permissões:
```typescript
- menu_dashboard
- view_pei
- view_paee
- menu_settings
```

#### 🧪 Casos de Teste:
1. **Ver PEIs dos filhos:** Deve ver PEIs de estudantes vinculados a ele
2. **Autorizar PAEE:** Deve conseguir autorizar/recusar autorização de PAEE
3. **Não ver outros estudantes:** NÃO deve ver dados de estudantes não vinculados
4. **Múltiplos tutorados:** Se responsável por 2 menores, deve ver ambos
5. **Dashboard agregado:** Deve ver resumo dos estudantes sob responsabilidade
6. **Receber notificações:** Deve ser notificado sobre autorizações pendentes
7. **Histórico de autorizações:** Deve ver histórico de autorizações dadas

---

## 🔄 FLUXOS DE TESTE CRÍTICOS

### Teste 1: Isolamento de Grupos
**Cenário:** Admin de JP vs Admin de CG  
**Objetivo:** Validar que admins de grupo só veem dados do próprio grupo

**Passos:**
1. Logar como Admin de João Pessoa
2. Acessar `/usuarios` → deve ver APENAS usuários de JP
3. Acessar `/cursos` → deve ver APENAS cursos de JP
4. Tentar acessar PEI de estudante de CG (via URL direta) → deve dar erro 403/404
5. Dashboard deve mostrar apenas estatísticas de JP

**RLS esperada:**
```sql
-- Em user_bonds, courses, disciplines, paees, peis, etc
WHERE group_id = get_user_group_id(auth.uid())
  OR user_is_group_admin(auth.uid(), group_id)
```

**Resultado esperado:**
- ✅ Vê todos os dados do grupo JP
- ❌ NÃO vê nenhum dado do grupo CG
- ✅ Pode criar/editar/deletar recursos do grupo JP
- ❌ Recebe erro ao tentar acessar dados de CG

---

### Teste 2: Hierarquia Coordenador
**Cenário:** Coordenador de Eng. Computação  
**Objetivo:** Validar que coordenadores só veem seus cursos

**Passos:**
1. Logar como coordenador de "Engenharia da Computação"
2. Acessar `/cursos` → deve ver APENAS "Engenharia da Computação"
3. Acessar `/disciplinas` → deve ver disciplinas do curso
4. Tentar editar curso "Medicina" (via URL) → deve falhar
5. Ver PEIs → apenas estudantes matriculados no seu curso

**RLS esperada:**
```sql
WHERE c.coordenador_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM course_disciplines cd
    JOIN course_periods cp ON cp.id = cd.course_period_id
    WHERE cp.course_id = c.id
  )
```

**Resultado esperado:**
- ✅ Vê apenas cursos que coordena
- ✅ Pode editar estrutura do curso (períodos, disciplinas)
- ❌ NÃO vê outros cursos do mesmo grupo
- ✅ Vê PEIs de estudantes matriculados

---

### Teste 3: Professor e Disciplinas
**Cenário:** Professor de "Cálculo I" turno manhã  
**Objetivo:** Validar acesso apenas às disciplinas lecionadas

**Passos:**
1. Logar como professor
2. Acessar `/disciplinas` → deve ver apenas "Cálculo I - Manhã"
3. Ver lista de estudantes → apenas da sua turma
4. Criar PEA para estudante da sua turma → deve funcionar
5. Tentar criar PEA em "Física II" → deve falhar
6. Criar RAI para avaliação → deve funcionar

**RLS esperada:**
```sql
WHERE EXISTS (
  SELECT 1 FROM user_disciplines ud
  WHERE ud.user_id = auth.uid()
    AND ud.discipline_id = disciplines.id
    AND ud.active = true
)
```

**Resultado esperado:**
- ✅ Vê apenas suas disciplinas
- ✅ Vê estudantes matriculados na disciplina
- ✅ Pode criar/editar PEA e RAI
- ❌ NÃO vê outras disciplinas
- ❌ NÃO pode criar PEA em disciplinas que não leciona

---

### Teste 4: Estudante Isolado
**Cenário:** Estudante comum  
**Objetivo:** Validar isolamento total de dados

**Passos:**
1. Logar como estudante
2. Acessar `/peis` → deve ver APENAS o próprio PEI (se tiver)
3. Tentar acessar `/usuarios` → deve redirecionar ou mostrar vazio
4. Tentar acessar PEI de outro estudante via URL → erro 403
5. Dashboard → apenas dados pessoais

**RLS esperada:**
```sql
WHERE pei.student_id = auth.uid()
  OR (
    SELECT student_id FROM paees WHERE id = pei.paee_id
  ) = auth.uid()
```

**Resultado esperado:**
- ✅ Vê apenas próprios dados
- ❌ NÃO vê dados de outros estudantes
- ❌ NÃO consegue editar nada
- ✅ Dashboard mostra informações pessoais
- ❌ Sem acesso a rotas administrativas

---

### Teste 5: Responsável e Tutorados
**Cenário:** Pai de 2 estudantes menores  
**Objetivo:** Validar acesso aos dados dos filhos

**Passos:**
1. Logar como responsável
2. Dashboard deve mostrar cards dos 2 filhos
3. Acessar PAEE de um filho → deve ver e poder autorizar
4. Tentar ver PAEE de estudante não vinculado → erro
5. Receber notificação de autorização pendente → deve funcionar
6. Aprovar/recusar autorização → deve registrar em histórico

**RLS esperada:**
```sql
WHERE paee.student_id IN (
  SELECT id FROM users 
  WHERE responsible_id = auth.uid()
)
```

**Resultado esperado:**
- ✅ Vê dados de todos os filhos
- ✅ Pode autorizar PAEEs
- ❌ NÃO vê estudantes não vinculados
- ✅ Recebe notificações
- ✅ Histórico de autorizações registrado

---

### Teste 6: Override Admin Geral
**Cenário:** Membro da Administração Geral  
**Objetivo:** Validar que tem acesso total mesmo sem permissões específicas

**Passos:**
1. Logar como membro da Admin Geral
2. Acessar qualquer tela → deve funcionar
3. Testar permissão inexistente → deve ter acesso (override)
4. Ver dados de todos os grupos → deve funcionar
5. Criar recursos em qualquer grupo → deve funcionar

**RLS esperada:**
```sql
-- Em praticamente todas as policies
WHERE is_administracao_geral_admin(
  (SELECT email FROM auth.users WHERE id = auth.uid())::text
)
  OR [condição específica da policy]
```

**Resultado esperado:**
- ✅ Acesso total a todos os grupos
- ✅ Bypass de todas as verificações de permissão
- ✅ Pode criar/editar/deletar qualquer recurso
- ✅ Ferramentas de diagnóstico disponíveis

---

## 📊 TABELA RESUMO: TELAS POR PERFIL

| Tela | Admin Geral | Admin Grupo | CLAI | Coordenador | Professor | Estudante | Responsável |
|------|-------------|-------------|------|-------------|-----------|-----------|-------------|
| Dashboard | ✅ Tudo | ✅ Grupo | ✅ Grupo | ✅ Cursos | ✅ Disciplinas | ✅ Próprio | ✅ Filhos |
| Usuários | ✅ CRUD | ✅ CRUD Grupo | 👁️ View | ❌ | ❌ | ❌ | ❌ |
| Grupos Perm. | ✅ CRUD | ✅ CRUD Grupo | ❌ | ❌ | ❌ | ❌ | ❌ |
| Cursos | ✅ CRUD | ✅ CRUD Grupo | 👁️ View | 👁️+✏️ Seus | 👁️ View | ❌ | ❌ |
| Disciplinas | ✅ CRUD | ✅ CRUD Grupo | 👁️ View | 👁️ Cursos | 👁️ Suas | ❌ | ❌ |
| PEIs/PAEEs | ✅ CRUD | ✅ CRUD Grupo | ✅ CRUD | 👁️+✏️ Cursos | 👁️ Disciplinas | 👁️ Próprio | 👁️ Filhos |
| Módulos PEI | ✅ CRUD | ✅ CRUD | ✅ CRUD | 👁️ View | ✅ PEA/RAI | ❌ | ❌ |
| Relatórios | ✅ All | ✅ Grupo | ✅ Grupo | 👁️+📄 Cursos | 👁️+📄 Disciplinas | ❌ | ❌ |
| Demandas | ✅ CRUD | ✅ CRUD Grupo | ✅ CRUD | ❌ | ❌ | ❌ | ❌ |
| Configurações | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Diagnóstico | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Ativ. Códigos | ✅ | ✅ Grupo | ❌ | ❌ | ❌ | ❌ | ❌ |
| Auditoria | ✅ | ✅ Grupo | ❌ | ❌ | ❌ | ❌ | ❌ |

**Legenda:**
- ✅ = Acesso total CRUD (Create, Read, Update, Delete)
- 👁️ = Apenas visualização (Read only)
- ✏️ = Pode editar alguns recursos específicos
- 📄 = Pode gerar relatórios
- ❌ = Sem acesso

---

## 🎯 SCRIPT DE VALIDAÇÃO SQL

### Script 1: Verificar Flags de Admin

```sql
-- ✅ 1. Verificar se usuário é Admin Geral
SELECT 
  u.email,
  is_administracao_geral_admin(u.email::text) as is_admin_geral,
  EXISTS(
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE up.user_id = u.id
      AND g.name = 'Administração Geral'
  ) as member_of_admin_geral
FROM auth.users u
WHERE u.email = 'bruno@pei.sistema.gov.br';
-- Esperado: both TRUE
```

### Script 2: Testar Isolamento de Grupo

```sql
-- ✅ 2. Admin de JP não vê usuários de CG
-- Simular contexto de autenticação
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claims" = '{"sub":"<uuid_admin_jp>","email":"admin@jp.gov.br"}';

-- Tentar buscar usuários de Campina Grande
SELECT COUNT(*) as usuarios_cg_visiveis
FROM users u
JOIN user_bonds ub ON ub.user_id = u.id
JOIN groups g ON g.id = ub.group_id
WHERE g.name = 'Campina Grande';
-- Esperado: 0 (RLS deve bloquear)

RESET ROLE;
```

### Script 3: Coordenador vê apenas seus cursos

```sql
-- ✅ 3. Coordenador vê apenas cursos que coordena
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claims" = '{"sub":"<uuid_coordenador>"}';

SELECT 
  c.name,
  c.coordenador_id,
  (c.coordenador_id = '<uuid_coordenador>') as is_my_course
FROM courses c;
-- Esperado: Apenas cursos com is_my_course = TRUE

RESET ROLE;
```

### Script 4: Professor vê apenas suas disciplinas

```sql
-- ✅ 4. Professor vê apenas disciplinas que leciona
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claims" = '{"sub":"<uuid_professor>"}';

SELECT 
  d.name,
  EXISTS(
    SELECT 1 FROM user_disciplines ud
    WHERE ud.user_id = '<uuid_professor>'
      AND ud.discipline_id = d.id
      AND ud.active = true
  ) as leciono
FROM disciplines d;
-- Esperado: Apenas disciplinas com leciono = TRUE

RESET ROLE;
```

### Script 5: Estudante vê apenas próprio PEI

```sql
-- ✅ 5. Estudante vê apenas próprio PEI
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claims" = '{"sub":"<uuid_estudante>"}';

SELECT 
  pei.id,
  pa.student_id,
  (pa.student_id = '<uuid_estudante>') as is_mine
FROM peis pei
JOIN paees pa ON pa.id = pei.paee_id;
-- Esperado: Apenas PEIs com is_mine = TRUE (ou nenhum se não tiver PEI)

RESET ROLE;
```

### Script 6: Responsável vê apenas filhos

```sql
-- ✅ 6. Responsável vê apenas estudantes sob responsabilidade
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claims" = '{"sub":"<uuid_responsavel>"}';

SELECT 
  u.name,
  u.responsible_id,
  (u.responsible_id = '<uuid_responsavel>') as is_my_child
FROM users u
WHERE u.type = 'Estudante';
-- Esperado: Apenas estudantes com is_my_child = TRUE

RESET ROLE;
```

---

## 📝 CHECKLIST FINAL DE VALIDAÇÃO

### ✅ Admin Geral (Bruno)
- [ ] Vê todos os grupos no dropdown de filtros
- [ ] Consegue criar usuário em qualquer grupo
- [ ] Vê PEIs de João Pessoa E Campina Grande
- [ ] Consegue deletar qualquer recurso (exceto protegidos como grupo Admin Geral)
- [ ] Dashboard mostra totais globais (todos os grupos)
- [ ] Acessa `/diagnostico-permissoes` com sucesso
- [ ] `isAdministracaoGeral` retorna `true`
- [ ] Tem acesso mesmo sem permissões específicas (override)

### ✅ Admin de Grupo (João Pessoa)
- [ ] Vê APENAS usuários do grupo João Pessoa
- [ ] NÃO vê cursos de Campina Grande
- [ ] Pode criar perfis apenas no seu grupo
- [ ] NÃO consegue deletar o grupo "João Pessoa"
- [ ] Dashboard mostra totais do grupo apenas
- [ ] Pode criar/editar/deletar recursos do grupo
- [ ] NÃO acessa `/diagnostico-permissoes`
- [ ] Queries com JOIN respeitam isolamento

### ✅ CLAI
- [ ] Vê todos os PAEEs do grupo
- [ ] Pode criar PEI para qualquer estudante do grupo
- [ ] Pode preencher qualquer módulo de PEI/PAEE
- [ ] NÃO pode criar novos usuários
- [ ] Gera relatórios de inclusão
- [ ] Pode processar autorizações de PAEE
- [ ] Dashboard mostra foco em educação inclusiva
- [ ] Menu "Usuários" mostra apenas visualização

### ✅ Coordenador (Eng. Computação)
- [ ] Vê APENAS curso "Engenharia da Computação"
- [ ] Vê disciplinas dos seus cursos
- [ ] Vê PEIs de estudantes matriculados
- [ ] NÃO vê curso "Medicina" do mesmo grupo
- [ ] Gera relatórios dos cursos
- [ ] Pode adicionar/remover disciplinas do curso
- [ ] Pode gerenciar períodos/semestres
- [ ] Se coordena 2 cursos, vê ambos

### ✅ Professor (Cálculo I - Manhã)
- [ ] Vê APENAS disciplina "Cálculo I - Manhã"
- [ ] Vê lista de estudantes matriculados
- [ ] Pode criar PEA para suas disciplinas
- [ ] Pode criar RAI para avaliar estudantes
- [ ] NÃO vê "Cálculo I - Noite" (outro professor)
- [ ] NÃO vê outras disciplinas
- [ ] Gera relatórios das disciplinas
- [ ] Se leciona 3 disciplinas, vê todas as 3

### ✅ Estudante
- [ ] Vê APENAS o próprio PEI (se tiver)
- [ ] NÃO vê lista de usuários
- [ ] NÃO consegue editar nenhum dado
- [ ] Dashboard mostra dados pessoais
- [ ] Sem acesso a rotas administrativas (`/usuarios`, `/cursos`, etc)
- [ ] Tentativa de acessar PEI de outro via URL → erro 403
- [ ] Se menor de 18, tem `responsible_id` preenchido

### ✅ Responsável (Pai de 2 estudantes)
- [ ] Vê PEIs dos 2 filhos
- [ ] Pode autorizar/recusar PAEE
- [ ] NÃO vê outros estudantes
- [ ] Dashboard mostra dados dos tutorados
- [ ] Recebe notificações de autorizações pendentes
- [ ] Histórico de autorizações registrado corretamente
- [ ] Se responsável por 1 filho, vê apenas 1
- [ ] Tentativa de acessar PAEE de não-vinculado → erro

---

## 🔍 FERRAMENTAS DE DIAGNÓSTICO

### 1. Página de Diagnóstico (`/diagnostico-permissoes`)

**Acessível apenas para:** `isAdministracaoGeral` ou `isSystemAdmin`

**Funcionalidades:**
- ✅ Mostra flags de admin (`is_system_admin`, `is_administracao_geral`)
- ✅ Lista todas as permissões ativas do usuário
- ✅ Agrupa permissões por categoria (Dashboard, Usuários, PEIs, etc)
- ✅ Mostra perfis e grupos vinculados
- ✅ Teste interativo de permissões
- ✅ Dados brutos da RPC `get_all_user_permissions_data` em JSON
- ✅ Comparação entre hooks (`useConsolidatedPermissions`, `useUnifiedPermissions`)

**Como usar:**
1. Logar como Admin Geral
2. Acessar `/diagnostico-permissoes` ou clicar em "Diagnóstico" no menu lateral
3. Ver flags, permissões e perfis
4. Testar uma permissão específica no painel de testes
5. Copiar JSON bruto se necessário para debugging

---

### 2. Logs do Supabase

**Logs de Auth:**
```sql
SELECT 
  id, 
  timestamp, 
  event_message, 
  metadata.msg as message
FROM auth_logs
ORDER BY timestamp DESC 
LIMIT 50;
```

**Logs de Banco (RLS errors):**
```sql
SELECT 
  identifier, 
  timestamp, 
  event_message, 
  parsed.error_severity
FROM postgres_logs
CROSS JOIN unnest(metadata) as m
CROSS JOIN unnest(m.parsed) as parsed
WHERE event_message ILIKE '%permission denied%'
  OR event_message ILIKE '%policy%'
ORDER BY timestamp DESC
LIMIT 50;
```

**Logs de Auditoria (app-level):**
```sql
SELECT 
  table_name,
  action,
  user_email,
  created_at,
  old_data,
  new_data
FROM audit_logs
ORDER BY created_at DESC
LIMIT 100;
```

---

### 3. Console do Navegador

**Filtros úteis:**
- `❌ Error: permission denied` - Erros de RLS
- `⚠️ RLS policy violation` - Violações de política
- `🔐 [useUserPermissions]` - Logs de permissões
- `🔐 [useConsolidatedPermissions]` - Logs consolidados
- `⏱️ TIMEOUT` - Problemas de performance

**Network tab:**
- Filtrar por "supabase.co"
- Procurar status 403 (Forbidden)
- Ver payload de queries RPC
- Verificar headers de autenticação

---

### 4. Queries Diretas de Verificação

**Verificar perfis de um usuário:**
```sql
SELECT 
  u.email,
  p.name as profile_name,
  g.name as group_name,
  array_agg(perm.permission) as permissions
FROM users u
JOIN user_profiles up ON up.user_id = u.id
JOIN profiles p ON p.id = up.profile_id
JOIN groups g ON g.id = p.group_id
LEFT JOIN permissions perm ON perm.profile_id = p.id
WHERE u.email = 'usuario@exemplo.com'
GROUP BY u.email, p.name, g.name;
```

**Verificar vínculos de estudante:**
```sql
SELECT 
  u.name as student_name,
  c.name as course_name,
  g.name as group_name,
  ub.identifier,
  ub.turno
FROM users u
JOIN user_bonds ub ON ub.user_id = u.id
JOIN courses c ON c.id = ub.course_id
JOIN groups g ON g.id = ub.group_id
WHERE u.email = 'estudante@exemplo.com';
```

**Verificar disciplinas de professor:**
```sql
SELECT 
  u.name as professor_name,
  d.name as discipline_name,
  ud.turno,
  ud.active
FROM users u
JOIN user_disciplines ud ON ud.user_id = u.id
JOIN disciplines d ON d.id = ud.discipline_id
WHERE u.email = 'professor@exemplo.com'
  AND ud.active = true;
```

---

## 📚 REFERÊNCIAS

### Documentação Interna
- `REGRAS_PERMISSOES.md` - Regras fundamentais de RLS
- `GUIA_TESTES_RLS.md` - Guia passo-a-passo de testes
- `PLANO_CORRECAO_SEGURANCA.md` - Plano de correção de segurança
- `PLANO_CORRECAO_COMPLETO.md` - Plano de correção completo

### Código Fonte
- `src/constants/defaultPermissions.ts` - Permissões padrão por perfil
- `src/types/permissionGroups.ts` - Tipos TypeScript de permissões
- `src/hooks/useUnifiedPermissions.ts` - Hook principal de verificação
- `src/hooks/useConsolidatedPermissions.ts` - Hook consolidado com RPC
- `src/hooks/useDiagnosticPermissions.ts` - Hook de diagnóstico
- `src/pages/PermissionDiagnostics.tsx` - Página de diagnóstico

### RPCs do Banco
- `get_all_user_permissions_data(user_email)` - Busca consolidada de permissões
- `is_administracao_geral_admin(user_email)` - Verifica se é Admin Geral
- `user_can_view_paee(paee_id)` - Verifica acesso a PAEE
- `user_can_edit_pei(pei_id)` - Verifica permissão de edição de PEI
- `user_is_group_admin(user_id, group_id)` - Verifica admin de grupo

### Tabelas Principais
- `users` - Dados básicos de usuários
- `user_profiles` - Vinculação usuário ↔ perfil
- `profiles` - Perfis de acesso
- `groups` - Grupos organizacionais
- `permissions` - Permissões por perfil
- `user_bonds` - Vínculos de estudantes
- `user_disciplines` - Disciplinas de professores
- `courses` - Cursos (com coordenador_id)

---

## 🎓 EXEMPLOS PRÁTICOS

### Exemplo 1: Criar Admin de Grupo

```sql
-- 1. Criar grupo (se não existir)
INSERT INTO groups (name) 
VALUES ('João Pessoa')
RETURNING id;

-- 2. Criar perfil de Admin no grupo
INSERT INTO profiles (group_id, name, profile_type)
VALUES ('<group_id>', 'Administradores', 'staff')
RETURNING id;

-- 3. Adicionar permissões ao perfil
INSERT INTO permissions (profile_id, permission)
SELECT '<profile_id>', unnest(ARRAY[
  'view_dashboard', 'menu_dashboard',
  'add_user', 'edit_user', 'delete_user', 'view_user', 'menu_users',
  'add_course', 'edit_course', 'delete_course', 'view_course', 'menu_courses',
  -- ... todas as permissões
]::app_permission[]);

-- 4. Criar usuário
INSERT INTO users (email, name, type)
VALUES ('admin.jp@gov.br', 'Admin JP', 'Técnico Administrativo em Educação')
RETURNING id;

-- 5. Vincular ao perfil
INSERT INTO user_profiles (user_id, profile_id)
VALUES ('<user_id>', '<profile_id>');

-- 6. Criar vínculo ao grupo
INSERT INTO user_bonds (user_id, group_id, identifier)
VALUES ('<user_id>', '<group_id>', 'ADMIN_JP_001');
```

### Exemplo 2: Criar Coordenador

```sql
-- 1. Criar usuário
INSERT INTO users (email, name, type)
VALUES ('coord.comp@univ.br', 'Coordenador Computação', 'Docente')
RETURNING id;

-- 2. Criar curso e associar coordenador
INSERT INTO courses (name, group_id, coordenador_id)
VALUES ('Engenharia da Computação', '<group_id>', '<user_id>')
RETURNING id;

-- 3. Adicionar ao perfil "Coordenadores" do grupo
INSERT INTO user_profiles (user_id, profile_id)
SELECT '<user_id>', p.id
FROM profiles p
WHERE p.name = 'Coordenadores'
  AND p.group_id = '<group_id>';

-- 4. Criar vínculo ao grupo
INSERT INTO user_bonds (user_id, group_id, identifier, course_id)
VALUES ('<user_id>', '<group_id>', 'COORD_001', '<course_id>');
```

### Exemplo 3: Criar Professor

```sql
-- 1. Criar usuário
INSERT INTO users (email, name, type)
VALUES ('prof.calc@univ.br', 'Professor Cálculo', 'Docente')
RETURNING id;

-- 2. Adicionar ao perfil "Professores"
INSERT INTO user_profiles (user_id, profile_id)
SELECT '<user_id>', p.id
FROM profiles p
WHERE p.name = 'Professores'
  AND p.group_id = '<group_id>';

-- 3. Vincular a disciplina
INSERT INTO user_disciplines (user_id, discipline_id, turno, active)
VALUES ('<user_id>', '<discipline_id>', 'Manhã', true);

-- 4. Criar vínculo ao grupo
INSERT INTO user_bonds (user_id, group_id, identifier)
VALUES ('<user_id>', '<group_id>', 'PROF_001');
```

---

## ⚠️ PONTOS DE ATENÇÃO

### 1. Isolamento de Grupo
- ✅ **SEMPRE** verificar `group_id` em policies
- ✅ Usar `user_is_group_admin(auth.uid(), group_id)` quando apropriado
- ❌ NUNCA permitir acesso cross-group sem ser Admin Geral

### 2. Hierarquia de Acesso
```
Admin Geral (tudo)
  └─ Admin de Grupo (apenas grupo)
      ├─ CLAI (PEIs/PAEEs do grupo)
      ├─ Coordenador (apenas seus cursos)
      └─ Professor (apenas suas disciplinas)
          └─ Estudante (apenas próprios dados)
```

### 3. Permissões vs RLS
- **Permissões** (`permissions` table): Controla visibilidade de menus/botões na UI
- **RLS Policies**: Controla acesso aos dados no banco
- **IMPORTANTE**: RLS é a camada de segurança, permissões são UX

### 4. Cache de Permissões
- `useConsolidatedPermissions` usa React Query com cache de 5min
- Invalidar cache após alterações de perfil/grupo
- Logout/login força reload de permissões

### 5. Testes com Múltiplos Perfis
- Um usuário pode ter VÁRIOS perfis
- Permissões são a UNIÃO de todos os perfis
- Admin Geral tem override total

---

**Última atualização:** 2025-11-21  
**Status:** ✅ Documentação completa e pronta para testes  
**Próximos passos:**  
1. Executar roteiro de testes com cada perfil
2. Validar isolamento de grupo
3. Testar hierarquia de acesso
4. Verificar logs de auditoria
5. Documentar casos de borda encontrados
