# 📘 Guia Completo de Instalação do SAEE

> **Sistema de Acompanhamento do Estudante com Especificidade**

Este guia fornece instruções detalhadas para instalação e configuração do SAEE em uma nova infraestrutura. Siga cada passo cuidadosamente para garantir uma instalação bem-sucedida.

---

## 📋 Índice

1. [Visão Geral](#1-visão-geral)
2. [Pré-requisitos](#2-pré-requisitos)
3. [Criação do Projeto Supabase](#3-criação-do-projeto-supabase)
4. [Clonando o Repositório](#4-clonando-o-repositório)
5. [Configuração das Variáveis de Ambiente](#5-configuração-das-variáveis-de-ambiente)
6. [Instalação do Supabase CLI](#6-instalação-do-supabase-cli)
7. [Aplicando as Migrations](#7-aplicando-as-migrations)
8. [Configurando os Secrets das Edge Functions](#8-configurando-os-secrets-das-edge-functions)
9. [Deploy das Edge Functions](#9-deploy-das-edge-functions)
10. [Primeiro Acesso - Criando o Administrador](#10-primeiro-acesso---criando-o-administrador)
11. [Configuração Inicial do Sistema](#11-configuração-inicial-do-sistema)
12. [Opções de Hospedagem](#12-opções-de-hospedagem)
13. [Troubleshooting](#13-troubleshooting)
14. [Suporte e Contribuição](#14-suporte-e-contribuição)

---

## 1. Visão Geral

### O que é o SAEE?

O SAEE (Sistema de Acompanhamento do Estudante com Especificidade) é uma aplicação web completa para gestão de Planos Educacionais Individualizados (PEI), Planos de Atendimento Educacional Especializado (PAEE), Planos de Ensino Adaptado (PEA) e Relatórios de Acompanhamento Individual (RAI).

### Arquitetura

```
┌─────────────────────────────────────────────────────────────┐
│                         SAEE                                │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    │
│   │   Frontend  │    │   Backend   │    │  Database   │    │
│   │   (React)   │◄──►│ (Supabase)  │◄──►│ (Postgres)  │    │
│   │             │    │             │    │             │    │
│   └─────────────┘    └─────────────┘    └─────────────┘    │
│         │                   │                   │          │
│         │            Edge Functions       RLS Policies     │
│         │                   │                   │          │
│         └───────────────────┴───────────────────┘          │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Tecnologias Utilizadas

| Componente | Tecnologia |
|------------|------------|
| Frontend | React 18, TypeScript, Tailwind CSS, shadcn/ui |
| Build Tool | Vite |
| Backend | Supabase (PostgreSQL + Edge Functions) |
| Autenticação | Supabase Auth |
| Armazenamento | Supabase Storage |

---

## 2. Pré-requisitos

### Software Necessário

| Software | Versão Mínima | Verificar Instalação |
|----------|---------------|---------------------|
| **Node.js** | 18.0.0 | `node --version` |
| **npm** | 9.0.0 | `npm --version` |
| **Git** | 2.30.0 | `git --version` |

### Instalação do Node.js

#### Windows
1. Baixe o instalador em [nodejs.org](https://nodejs.org/)
2. Execute o instalador e siga as instruções
3. Reinicie o terminal após a instalação

#### macOS
```bash
# Usando Homebrew
brew install node

# Ou usando NVM (recomendado)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 20
nvm use 20
```

#### Linux (Ubuntu/Debian)
```bash
# Usando NVM (recomendado)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 20
nvm use 20

# Ou via apt (pode não ter a versão mais recente)
sudo apt update
sudo apt install nodejs npm
```

### Conta no Supabase

1. Acesse [supabase.com](https://supabase.com)
2. Clique em "Start your project"
3. Faça login com GitHub, GitLab ou e-mail
4. Anote suas credenciais - você precisará delas mais tarde

---

## 3. Criação do Projeto Supabase

### Passo 1: Acessar o Dashboard

1. Faça login em [supabase.com](https://supabase.com)
2. Clique em "New Project"

### Passo 2: Configurar o Projeto

Preencha os campos:

| Campo | Valor Recomendado | Observações |
|-------|-------------------|-------------|
| **Organization** | Sua organização | Crie uma se não tiver |
| **Name** | `saee-production` | Ou outro nome descritivo |
| **Database Password** | Senha forte | ⚠️ **ANOTE ESTA SENHA** |
| **Region** | South America (São Paulo) | Para melhor latência no Brasil |
| **Pricing Plan** | Free tier (para teste) | Pode fazer upgrade depois |

### Passo 3: Aguardar Provisionamento

O Supabase levará 1-3 minutos para criar o projeto. Aguarde a mensagem de conclusão.

### Passo 4: Obter Credenciais

1. No menu lateral, vá em **Settings** → **API**
2. Copie e salve as seguintes informações:

```
Project URL: https://xxxxxxxxxxxxx.supabase.co
anon/public key: eyJhbGciOiJIUzI1NiIsInR5cCI6...
service_role key: eyJhbGciOiJIUzI1NiIsInR5cCI6... (SECRETO!)
```

⚠️ **ATENÇÃO**: A `service_role key` é **secreta** e dá acesso administrativo total ao banco. Nunca exponha em código frontend ou repositórios públicos!

### Passo 5: Obter o Project Reference ID

Na URL do seu projeto: `https://supabase.com/dashboard/project/XXXXXXXXXXXXX`

O `XXXXXXXXXXXXX` é o seu **Project Reference ID** (ou `project_ref`).

---

## 4. Clonando o Repositório

### Passo 1: Clonar o Código

```bash
# Clone o repositório
git clone https://github.com/SEU_USUARIO/saee.git

# Ou, se você fez fork
git clone https://github.com/SEU_FORK/saee.git

# Entre na pasta do projeto
cd saee
```

### Passo 2: Instalar Dependências

```bash
# Instalar todas as dependências
npm install

# Aguarde a instalação (~2-5 minutos dependendo da conexão)
```

### Passo 3: Verificar Instalação

```bash
# Verificar se instalou corretamente
npm list --depth=0
```

Você deve ver uma lista de pacotes sem erros.

---

## 5. Configuração das Variáveis de Ambiente

### Passo 1: Criar Arquivo .env

Na raiz do projeto, crie um arquivo chamado `.env`:

```bash
# No Linux/macOS
touch .env

# No Windows (PowerShell)
New-Item -ItemType File -Name ".env"
```

### Passo 2: Adicionar Variáveis

Abra o arquivo `.env` e adicione:

```env
# ═══════════════════════════════════════════════════════════
# CONFIGURAÇÃO DO SUPABASE - SAEE
# ═══════════════════════════════════════════════════════════

# URL do seu projeto Supabase
VITE_SUPABASE_URL="https://SEU_PROJECT_REF.supabase.co"

# Chave pública (anon key) - pode ser exposta no frontend
VITE_SUPABASE_PUBLISHABLE_KEY="sua_anon_key_aqui"

# ID do projeto (project reference)
VITE_SUPABASE_PROJECT_ID="SEU_PROJECT_REF"
```

### Exemplo Preenchido

```env
VITE_SUPABASE_URL="https://xyzabc123.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh5emFiYzEyMyIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzAwMDAwMDAwLCJleHAiOjIwMDAwMDAwMDB9.xxxxx"
VITE_SUPABASE_PROJECT_ID="xyzabc123"
```

⚠️ **IMPORTANTE**: 
- Use suas próprias credenciais obtidas no passo anterior
- O arquivo `.env` está no `.gitignore` e **não será commitado**
- Nunca coloque a `service_role_key` no arquivo `.env` do frontend

---

## 6. Instalação do Supabase CLI

### Passo 1: Instalar o CLI

```bash
# Instalar globalmente
npm install -g supabase

# Verificar instalação
supabase --version
```

### Passo 2: Fazer Login

```bash
supabase login
```

Isso abrirá o navegador para autenticação. Faça login com a mesma conta do Supabase Dashboard.

### Passo 3: Vincular ao Projeto

```bash
# Vincular ao seu projeto Supabase
supabase link --project-ref SEU_PROJECT_REF
```

Quando solicitado, digite a **senha do banco de dados** que você criou no passo 3.2.

### Verificar Vinculação

```bash
supabase status
```

Deve mostrar informações do seu projeto conectado.

---

## 7. Aplicando as Migrations

As migrations criam toda a estrutura do banco de dados: tabelas, funções, triggers, políticas RLS, etc.

### Opção A: Via CLI (Recomendado)

```bash
# Aplicar todas as migrations
supabase db push
```

Aguarde a conclusão. Isso pode levar alguns minutos.

### Opção B: Via Dashboard

Se preferir aplicar manualmente:

1. Acesse o **SQL Editor** no Supabase Dashboard
2. Na pasta `supabase/migrations/` do projeto, há vários arquivos `.sql`
3. Execute cada arquivo **na ordem cronológica** (pelo prefixo de data)
4. Verifique se não há erros após cada execução

### Verificar Migrations

```bash
# Verificar status das migrations
supabase db remote list
```

Ou no Dashboard: **Database** → **Migrations**

---

## 8. Configurando os Secrets das Edge Functions

As Edge Functions precisam de variáveis de ambiente (secrets) para funcionar.

### Passo 1: Acessar Configurações

1. No Supabase Dashboard, vá em **Settings** → **Edge Functions**
2. Clique em **Manage Secrets**

### Passo 2: Adicionar Secrets

Adicione os seguintes secrets:

| Nome | Valor | Obrigatório |
|------|-------|-------------|
| `SUPABASE_SERVICE_ROLE_KEY` | Sua service_role key | ✅ Sim |
| `SUPABASE_URL` | URL do projeto | ✅ Sim (auto-preenchido) |

### Passo 3: Verificar

Após adicionar, você verá os secrets listados (valores ocultos por segurança).

---

## 9. Deploy das Edge Functions

### Passo 1: Deploy de Todas as Funções

```bash
# Deploy de todas as edge functions
supabase functions deploy
```

### Passo 2: Deploy Individual (se necessário)

```bash
# Deploy função específica
supabase functions deploy initial-setup --no-verify-jwt
supabase functions deploy create-user
supabase functions deploy activate-account --no-verify-jwt
supabase functions deploy generate-activation-code
supabase functions deploy batch-generate-codes
supabase functions deploy request-password-recovery --no-verify-jwt
supabase functions deploy reset-user-password --no-verify-jwt
supabase functions deploy send-authorization-request
supabase functions deploy respond-authorization
supabase functions deploy confirm-authorization-response
supabase functions deploy cancel-authorization-request
supabase functions deploy reforward-authorization
supabase functions deploy sync-users-auth
supabase functions deploy diagnose-user-sync
supabase functions deploy get-desynchronized-users
supabase functions deploy recover-deleted-users
supabase functions deploy archive-old-notifications
supabase functions deploy sync-user-ids
```

### Passo 3: Verificar Deploy

No Supabase Dashboard, vá em **Edge Functions** para ver todas as funções deployadas.

---

## 10. Primeiro Acesso - Criando o Administrador

### Passo 1: Iniciar o Servidor de Desenvolvimento

```bash
npm run dev
```

O servidor iniciará em `http://localhost:5173` (ou outra porta se ocupada).

### Passo 2: Acessar a Página de Setup

Abra o navegador e acesse:

```
http://localhost:5173/setup
```

### Passo 3: Preencher o Formulário

Você verá um formulário para criar o primeiro administrador:

| Campo | Descrição |
|-------|-----------|
| **Nome Completo** | Seu nome (mínimo 3 caracteres) |
| **E-mail** | E-mail institucional válido |
| **Senha** | Mínimo 8 caracteres, com letras, números e símbolos |
| **Confirmar Senha** | Repetir a senha |
| **Termos** | Marcar checkbox de aceite |

### Passo 4: Criar Administrador

Clique em **"Criar Administrador e Iniciar"**.

Se tudo correr bem, você será redirecionado para a página de login.

### Passo 5: Fazer Login

Use as credenciais que você acabou de criar para fazer login.

---

## 11. Configuração Inicial do Sistema

Após o primeiro login, configure o sistema:

### 11.1. Verificar Grupos e Perfis

1. Acesse **Grupos e Permissões** no menu
2. Verifique se existem os grupos:
   - Administração Geral
   - Coordenadores
   - Professores
   - Estudantes
3. Verifique os perfis associados

### 11.2. Criar Cursos

1. Acesse **Cursos** no menu
2. Clique em **"Novo Curso"**
3. Preencha: nome, nível, formação, turnos
4. Adicione períodos e disciplinas

### 11.3. Cadastrar Usuários

1. Acesse **Usuários** no menu
2. Cadastre coordenadores, professores e estudantes
3. Gere códigos de ativação para cada usuário

### 11.4. Configurar Permissões

1. Volte em **Grupos e Permissões**
2. Ajuste as permissões de cada perfil conforme necessidade

---

## 12. Opções de Hospedagem

### Opção A: Vercel (Recomendado para produção)

#### Passo 1: Instalar Vercel CLI

```bash
npm install -g vercel
```

#### Passo 2: Login

```bash
vercel login
```

#### Passo 3: Deploy

```bash
vercel
```

Siga as instruções interativas.

#### Passo 4: Configurar Variáveis de Ambiente

No Dashboard da Vercel:
1. Acesse seu projeto
2. Vá em **Settings** → **Environment Variables**
3. Adicione as mesmas variáveis do `.env`

---

### Opção B: Netlify

#### Passo 1: Instalar Netlify CLI

```bash
npm install -g netlify-cli
```

#### Passo 2: Login

```bash
netlify login
```

#### Passo 3: Inicializar

```bash
netlify init
```

#### Passo 4: Deploy

```bash
netlify deploy --prod
```

#### Passo 5: Configurar Variáveis

No Dashboard do Netlify, configure as variáveis de ambiente.

---

### Opção C: VPS Próprio (nginx + Node.js)

#### Passo 1: Build do Projeto

```bash
npm run build
```

Isso gerará a pasta `dist/` com os arquivos estáticos.

#### Passo 2: Configurar nginx

```nginx
server {
    listen 80;
    server_name seu-dominio.com;
    
    root /var/www/saee/dist;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # Cache de assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

#### Passo 3: Copiar Arquivos

```bash
scp -r dist/* usuario@servidor:/var/www/saee/
```

#### Passo 4: Configurar HTTPS (Recomendado)

```bash
sudo certbot --nginx -d seu-dominio.com
```

---

### Opção D: Lovable

Se você fez fork do projeto no Lovable:

1. Acesse [lovable.dev](https://lovable.dev)
2. Abra o projeto
3. Vá em **Settings** → **Connect to Supabase**
4. Insira as credenciais do seu Supabase
5. Clique em **Publish** para gerar a URL pública

---

## 13. Troubleshooting

### Problema: "Erro ao conectar ao Supabase"

**Causa**: Variáveis de ambiente incorretas ou ausentes.

**Solução**:
1. Verifique se o arquivo `.env` existe
2. Confirme se as URLs e chaves estão corretas
3. Reinicie o servidor: `npm run dev`

---

### Problema: "Migrations falharam"

**Causa**: Migrations executadas fora de ordem ou banco corrompido.

**Solução**:
1. No Dashboard, vá em **Database** → **Tables**
2. Verifique se há tabelas parcialmente criadas
3. Se necessário, delete o projeto e crie um novo
4. Execute `supabase db push` novamente

---

### Problema: "Edge functions não funcionam"

**Causa**: Secrets não configurados ou função não deployada.

**Solução**:
1. Verifique os secrets em **Settings** → **Edge Functions**
2. Confirme que `SUPABASE_SERVICE_ROLE_KEY` está configurado
3. Re-deploy: `supabase functions deploy NOME_FUNCAO`

---

### Problema: "Não consigo criar administrador"

**Causa**: Migrations não aplicadas ou edge function não deployada.

**Solução**:
1. Verifique se a tabela `groups` existe com o grupo "Administração Geral"
2. Verifique se a função `initial-setup` está deployada
3. Veja os logs da função no Dashboard

---

### Problema: "Tela branca após login"

**Causa**: Erro no carregamento de dados do usuário.

**Solução**:
1. Abra o Console do navegador (F12)
2. Verifique erros de rede ou JavaScript
3. Confirme que as RLS policies estão corretas

---

### Problema: "Erro 403 Forbidden"

**Causa**: Políticas RLS bloqueando acesso.

**Solução**:
1. No Dashboard, vá em **Database** → **Tables**
2. Verifique as RLS policies da tabela em questão
3. Confirme que o usuário tem as permissões necessárias

---

## 14. Suporte e Contribuição

### Reportando Bugs

1. Acesse a página de **Issues** no repositório GitHub
2. Clique em **New Issue**
3. Use o template de bug report
4. Inclua:
   - Descrição do problema
   - Passos para reproduzir
   - Comportamento esperado vs atual
   - Screenshots (se aplicável)
   - Versão do Node.js e navegador

### Contribuindo com Código

1. Faça fork do repositório
2. Crie uma branch: `git checkout -b feature/minha-feature`
3. Faça commits: `git commit -m 'feat: adiciona nova funcionalidade'`
4. Push: `git push origin feature/minha-feature`
5. Abra um Pull Request

### Convenção de Commits

```
feat: nova funcionalidade
fix: correção de bug
docs: atualização de documentação
style: formatação, sem mudança de código
refactor: refatoração de código
test: adição de testes
chore: tarefas de manutenção
```

### Licença

Este projeto está sob licença MIT. Veja o arquivo `LICENSE` para detalhes.

---

## Checklist de Instalação

Use este checklist para garantir que tudo foi configurado:

- [ ] Node.js 18+ instalado
- [ ] Projeto Supabase criado
- [ ] Repositório clonado
- [ ] Dependências instaladas (`npm install`)
- [ ] Arquivo `.env` configurado
- [ ] Supabase CLI instalado e vinculado
- [ ] Migrations aplicadas (`supabase db push`)
- [ ] Secrets das Edge Functions configurados
- [ ] Edge Functions deployadas
- [ ] Administrador criado via `/setup`
- [ ] Login bem-sucedido
- [ ] Sistema funcionando corretamente

---

**Parabéns!** 🎉 Se você chegou até aqui, o SAEE está instalado e funcionando na sua infraestrutura.

Para dúvidas ou sugestões, abra uma issue no repositório ou entre em contato com a equipe de desenvolvimento.
