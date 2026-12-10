# 📘 Guia Completo de Instalação do SAEE

> **Sistema de Acompanhamento do Estudante com Especificidade**

Este guia fornece instruções detalhadas para instalação e configuração do SAEE em uma nova infraestrutura institucional. O sistema pode ser instalado de forma independente por qualquer instituição de ensino que deseje utilizá-lo para gestão do Atendimento Educacional Especializado (AEE).

---

## 📋 Índice

1. [Visão Geral](#1-visão-geral)
2. [Pré-requisitos](#2-pré-requisitos)
3. [Criação do Projeto Supabase](#3-criação-do-projeto-supabase)
4. [Clonando o Repositório](#4-clonando-o-repositório)
5. [Configuração do Projeto Local](#5-configuração-do-projeto-local)
6. [Instalação do Supabase CLI](#6-instalação-do-supabase-cli)
7. [Aplicando as Migrations](#7-aplicando-as-migrations)
8. [Configuração do Supabase Auth](#8-configuração-do-supabase-auth)
9. [Configurando os Secrets das Edge Functions](#9-configurando-os-secrets-das-edge-functions)
10. [Deploy das Edge Functions](#10-deploy-das-edge-functions)
11. [Primeiro Acesso - Criando o Administrador](#11-primeiro-acesso---criando-o-administrador)
12. [Configuração Inicial do Sistema](#12-configuração-inicial-do-sistema)
13. [Opções de Hospedagem do Frontend](#13-opções-de-hospedagem-do-frontend)
14. [Self-Hosting Completo (Supabase Local)](#14-self-hosting-completo-supabase-local)
15. [Backup e Restauração](#15-backup-e-restauração)
16. [Atualização do Sistema](#16-atualização-do-sistema)
17. [Troubleshooting](#17-troubleshooting)
18. [Suporte e Contribuição](#18-suporte-e-contribuição)

---

## 1. Visão Geral

### O que é o SAEE?

O SAEE (Sistema de Acompanhamento do Estudante com Especificidade) é uma aplicação web completa para gestão de Planos Educacionais Individualizados (PEI), Planos de Atendimento Educacional Especializado (PAEE), Planos de Ensino Adaptado (PEA) e Relatórios de Acompanhamento Individual (RAI).

### Modelo de Instalação

O SAEE foi projetado para que **cada instituição possua sua própria instância independente**. Isso significa que:

- Cada instituição tem seu próprio banco de dados isolado
- Os dados dos estudantes permanecem sob controle exclusivo da instituição
- A instituição pode personalizar permissões e fluxos conforme sua necessidade
- Não há dependência de um servidor central compartilhado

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

> 💡 **Alternativa Self-Hosted**: Se a instituição preferir não usar o Supabase Cloud, é possível rodar o Supabase localmente. Veja a [Seção 14 - Self-Hosting Completo](#14-self-hosting-completo-supabase-local).

---

## 3. Criação do Projeto Supabase

> ⚠️ **Pule esta seção se for usar Self-Hosting** (Seção 14). Ela se aplica apenas ao Supabase Cloud.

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

### Limites dos Planos Supabase

| Recurso | Free | Pro ($25/mês) |
|---------|------|---------------|
| **Banco de dados** | 500 MB | 8 GB (expansível) |
| **Storage** | 1 GB | 100 GB (expansível) |
| **Edge Functions** | 500K invocações/mês | 2M invocações/mês |
| **Usuários autenticados** | Ilimitados | Ilimitados |
| **Backups** | Não | Diários (7 dias) |

> 📌 **Recomendação**: Para uso institucional em produção, o plano **Pro** é recomendado, especialmente pelo suporte a backups automáticos e maior capacidade de armazenamento.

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

# Entre na pasta do projeto
cd saee
```

### Passo 2: Instalar Dependências

```bash
npm install
```

### Passo 3: Verificar Instalação

```bash
npm list --depth=0
```

Você deve ver uma lista de pacotes sem erros.

---

## 5. Configuração do Projeto Local

Esta seção é **crítica**. Você precisará editar **três arquivos** para apontar o sistema para o seu Supabase.

### 5.1. Arquivo `.env`

Na raiz do projeto, crie um arquivo chamado `.env`:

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

### 5.2. Arquivo `src/integrations/supabase/client.ts` ⚠️ OBRIGATÓRIO

Este arquivo contém as credenciais do Supabase **hardcoded** e **precisa ser editado manualmente**. Abra o arquivo e substitua as duas constantes pelos valores do seu projeto:

```typescript
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

// ⚠️ ALTERE ESTAS DUAS LINHAS com as credenciais do SEU projeto Supabase
const SUPABASE_URL = "https://SEU_PROJECT_REF.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sua_anon_key_aqui";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: window.localStorage,
    storageKey: 'saee-auth-session',
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});
```

> ⚠️ **IMPORTANTE**: Se você não editar este arquivo, o sistema tentará se conectar ao Supabase do desenvolvedor original, e não ao seu. Este é o passo mais importante da configuração.

### 5.3. Arquivo `supabase/config.toml`

Edite o arquivo `supabase/config.toml` e substitua o `project_id` na primeira linha:

```toml
project_id = "SEU_PROJECT_REF"
```

O restante do arquivo (configurações das Edge Functions) pode ser mantido como está.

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

Quando solicitado, digite a **senha do banco de dados** que você criou na seção 3.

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

No Dashboard: **Database** → **Migrations** para ver as migrations aplicadas.

---

## 8. Configuração do Supabase Auth

Esta etapa é **obrigatória** para que o fluxo de autenticação do SAEE funcione corretamente.

### 8.1. Configurar Site URL

1. No Supabase Dashboard, vá em **Authentication** → **URL Configuration**
2. Em **Site URL**, insira a URL onde o frontend será acessado:
   - Desenvolvimento local: `http://localhost:5173`
   - Produção: `https://saee.suainstituicao.edu.br`

### 8.2. Configurar Redirect URLs

Na mesma página, em **Redirect URLs**, adicione:

```
http://localhost:5173/**
https://saee.suainstituicao.edu.br/**
```

Adicione todas as URLs em que o frontend pode ser acessado (incluindo domínios de staging, se houver).

### 8.3. Desabilitar Confirmação de Email ⚠️ CRÍTICO

O SAEE **não usa** o fluxo padrão de confirmação por e-mail do Supabase. Ele possui seu próprio sistema de ativação de contas com códigos de ativação (gerados pelo administrador).

Para que isso funcione:

1. Vá em **Authentication** → **Providers** → **Email**
2. **Desmarque** a opção **"Confirm email"**
3. Clique em **Save**

> ⚠️ Se esta opção não for desmarcada, os usuários criados pelo SAEE ficarão com status "não confirmado" e não conseguirão fazer login, mesmo tendo um código de ativação válido.

### 8.4. Desabilitar Signup Público (Recomendado)

Como o SAEE controla o cadastro de usuários internamente (via Edge Functions com service_role), é recomendável desabilitar o signup público:

1. Vá em **Authentication** → **Providers** → **Email**
2. **Desmarque** a opção **"Enable Sign Up"** (se disponível)

Isso impede que qualquer pessoa crie contas diretamente pela API do Supabase.

---

## 9. Configurando os Secrets das Edge Functions

As Edge Functions precisam de variáveis de ambiente (secrets) para funcionar.

### Passo 1: Acessar Configurações

1. No Supabase Dashboard, vá em **Settings** → **Edge Functions**
2. Clique em **Manage Secrets**

### Passo 2: Adicionar Secrets

Adicione os seguintes secrets:

| Nome | Valor | Obrigatório |
|------|-------|-------------|
| `SUPABASE_SERVICE_ROLE_KEY` | Sua service_role key | ✅ Sim |
| `SUPABASE_URL` | URL do projeto | ✅ Sim (geralmente auto-preenchido) |

> 📌 Os secrets `SUPABASE_URL` e `SUPABASE_ANON_KEY` normalmente já estão pré-configurados pelo Supabase. Verifique se existem antes de adicioná-los.

### Passo 3: Verificar

Após adicionar, você verá os secrets listados (valores ocultos por segurança).

---

## 10. Deploy das Edge Functions

### Passo 1: Deploy de Todas as Funções

```bash
supabase functions deploy
```

### Passo 2: Deploy Individual (se necessário)

Caso o deploy em lote falhe, execute individualmente. Note que algumas funções **não verificam JWT** (marcadas com `--no-verify-jwt`), pois são acessadas por usuários não autenticados:

```bash
# Funções SEM verificação de JWT (acesso público)
supabase functions deploy initial-setup --no-verify-jwt
supabase functions deploy activate-account --no-verify-jwt
supabase functions deploy request-password-recovery --no-verify-jwt
supabase functions deploy reset-user-password --no-verify-jwt

# Funções COM verificação de JWT (requer autenticação)
supabase functions deploy create-user
supabase functions deploy generate-activation-code
supabase functions deploy batch-generate-codes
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

> 📌 As configurações de `verify_jwt` estão definidas no arquivo `supabase/config.toml`. Se você usou `supabase functions deploy` (sem nome), as configurações do `config.toml` são respeitadas automaticamente.

### Passo 3: Verificar Deploy

No Supabase Dashboard, vá em **Edge Functions** para ver todas as funções deployadas.

---

## 11. Primeiro Acesso - Criando o Administrador

### Passo 1: Iniciar o Servidor de Desenvolvimento

```bash
npm run dev
```

O servidor iniciará em `http://localhost:5173` (ou outra porta se ocupada).

### Passo 2: Acessar a Página de Setup

> **Obrigatório:** antes, defina o segredo `INITIAL_SETUP_TOKEN` (mínimo 16 caracteres) nas *Edge Function Secrets* do Supabase. Ele será pedido no campo "Código de instalação". Sem ele, a configuração inicial fica desabilitada. Após criar o administrador, apague o segredo.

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

## 12. Configuração Inicial do Sistema

Após o primeiro login, configure o sistema:

### 12.1. Verificar Grupos e Perfis

1. Acesse **Grupos e Permissões** no menu
2. Verifique se existem os grupos:
   - Administração Geral
   - Coordenadores
   - Professores
   - Estudantes
3. Verifique os perfis associados

### 12.2. Criar Cursos

1. Acesse **Cursos** no menu
2. Clique em **"Novo Curso"**
3. Preencha: nome, nível, formação, turnos
4. Adicione períodos e disciplinas

### 12.3. Cadastrar Usuários

1. Acesse **Usuários** no menu
2. Cadastre coordenadores, professores e estudantes
3. Gere códigos de ativação para cada usuário

### 12.4. Configurar Permissões

1. Volte em **Grupos e Permissões**
2. Ajuste as permissões de cada perfil conforme necessidade

---

## 13. Opções de Hospedagem do Frontend

Após configurar o backend (Supabase), você precisa hospedar o frontend (a aplicação React). Escolha uma das opções abaixo:

### Opção A: VPS Linux (nginx)

#### 1. Build do Projeto

```bash
npm run build
```

Isso gerará a pasta `dist/` com os arquivos estáticos.

#### 2. Copiar Arquivos para o Servidor

```bash
scp -r dist/* usuario@servidor:/var/www/saee/
```

#### 3. Configurar nginx

```nginx
server {
    listen 80;
    server_name saee.suainstituicao.edu.br;

    root /var/www/saee;
    index index.html;

    # SPA routing - redireciona todas as rotas para index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache de assets estáticos
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Bloquear acesso a arquivos sensíveis
    location ~ /\. {
        deny all;
    }
}
```

#### 4. Configurar HTTPS (Obrigatório para produção)

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d saee.suainstituicao.edu.br
```

#### 5. Configurar Firewall (Recomendado)

```bash
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

---

### Opção B: VPS Windows (IIS)

#### 1. Build do Projeto

No terminal (PowerShell ou CMD):

```bash
npm run build
```

#### 2. Instalar IIS

1. Abra o **Gerenciador do Servidor**
2. Clique em **Adicionar funções e recursos**
3. Selecione **Servidor Web (IIS)**
4. Instale também o módulo **URL Rewrite** (baixe em [iis.net/downloads](https://www.iis.net/downloads/microsoft/url-rewrite))

#### 3. Configurar o Site

1. Copie o conteúdo da pasta `dist/` para `C:\inetpub\saee\`
2. No **Gerenciador do IIS**, crie um novo site apontando para essa pasta
3. Configure o binding para o domínio desejado

#### 4. Criar `web.config` para SPA Routing

Crie o arquivo `C:\inetpub\saee\web.config` com o seguinte conteúdo:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <rules>
        <rule name="SPA Routes" stopProcessing="true">
          <match url=".*" />
          <conditions logicalGrouping="MatchAll">
            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
            <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
          </conditions>
          <action type="Rewrite" url="/index.html" />
        </rule>
      </rules>
    </rewrite>

    <staticContent>
      <mimeMap fileExtension=".json" mimeType="application/json" />
      <mimeMap fileExtension=".woff" mimeType="font/woff" />
      <mimeMap fileExtension=".woff2" mimeType="font/woff2" />
    </staticContent>
  </system.webServer>
</configuration>
```

> ⚠️ O módulo **URL Rewrite** é obrigatório para que o SPA routing funcione. Sem ele, ao acessar qualquer rota diretamente (ex: `/dashboard`), o IIS retornará erro 404.

#### 5. Configurar HTTPS

Use o **Gerenciador do IIS** para importar um certificado SSL, ou utilize o [win-acme](https://www.win-acme.com/) para certificados Let's Encrypt gratuitos.

---

### Opção C: Docker

#### 1. Criar `Dockerfile`

Na raiz do projeto, crie um arquivo `Dockerfile`:

```dockerfile
# Etapa 1: Build
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Etapa 2: Servir com nginx
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### 2. Criar `nginx.conf`

Na raiz do projeto, crie o arquivo `nginx.conf`:

```nginx
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

#### 3. Criar `docker-compose.yml` (opcional)

```yaml
version: '3.8'
services:
  saee-frontend:
    build: .
    ports:
      - "80:80"
    restart: unless-stopped
```

#### 4. Build e Run

```bash
# Build da imagem
docker build -t saee-frontend .

# Rodar o container
docker run -d -p 80:80 --name saee --restart unless-stopped saee-frontend

# Ou com docker-compose
docker compose up -d
```

---

### Opção D: Nuvem (Vercel ou Netlify)

#### Vercel

```bash
npm install -g vercel
vercel login
vercel
```

No Dashboard da Vercel, adicione as variáveis de ambiente (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID`).

#### Netlify

```bash
npm install -g netlify-cli
netlify login
netlify init
netlify deploy --prod
```

No Dashboard do Netlify, configure as variáveis de ambiente.

> 📌 Tanto Vercel quanto Netlify possuem planos gratuitos suficientes para a maioria das instituições. Ambos oferecem HTTPS automático e CDN global.

---

### Opção E: Lovable

Se você fez fork do projeto no Lovable:

1. Acesse [lovable.dev](https://lovable.dev)
2. Abra o projeto
3. Vá em **Settings** → **Connect to Supabase**
4. Insira as credenciais do seu Supabase
5. Clique em **Publish** para gerar a URL pública

---

## 14. Self-Hosting Completo (Supabase Local)

Se a instituição preferir **não depender do Supabase Cloud** e rodar todo o stack localmente (frontend + backend + banco de dados), é possível usar o Supabase self-hosted.

### Quando usar Self-Hosting?

| Cenário | Recomendação |
|---------|-------------|
| Teste e desenvolvimento | ✅ Self-hosted é ideal |
| Produção com poucos usuários | ⚡ Supabase Cloud Free é suficiente |
| Produção institucional | 🏢 Supabase Cloud Pro OU Self-hosted |
| Exigência de dados on-premises | ✅ Self-hosted é obrigatório |
| Sem equipe de infra dedicada | ☁️ Supabase Cloud é mais fácil |

### Pré-requisitos para Self-Hosting

- **Docker** e **Docker Compose** instalados
- Mínimo 4 GB de RAM disponível
- 10 GB de espaço em disco

### Opção A: Via Supabase CLI (Desenvolvimento)

```bash
# Na pasta do projeto
supabase start
```

Isso iniciará uma instância local completa do Supabase (PostgreSQL, Auth, Storage, Edge Functions). Ao final, o CLI exibirá as credenciais locais:

```
API URL: http://localhost:54321
anon key: eyJ...
service_role key: eyJ...
DB URL: postgresql://postgres:postgres@localhost:54322/postgres
Studio URL: http://localhost:54323
```

Use essas credenciais no `.env` e no `client.ts`:

```env
VITE_SUPABASE_URL="http://localhost:54321"
VITE_SUPABASE_PUBLISHABLE_KEY="anon_key_local"
VITE_SUPABASE_PROJECT_ID="local"
```

> ⚠️ Esta opção é recomendada apenas para **desenvolvimento e testes**. Para produção, use a Opção B.

### Opção B: Via Docker Compose (Produção)

O Supabase disponibiliza um docker-compose oficial para self-hosting:

1. Clone o repositório do Supabase:

```bash
git clone --depth 1 https://github.com/supabase/supabase
cd supabase/docker
cp .env.example .env
```

2. Edite o arquivo `.env` com senhas fortes para:
   - `POSTGRES_PASSWORD`
   - `JWT_SECRET`
   - `ANON_KEY` e `SERVICE_ROLE_KEY` (gere em [supabase.com/docs/guides/self-hosting](https://supabase.com/docs/guides/self-hosting))
   - `DASHBOARD_USERNAME` e `DASHBOARD_PASSWORD`

3. Inicie os serviços:

```bash
docker compose up -d
```

4. Acesse o Studio em `http://localhost:8000`

5. Aplique as migrations do SAEE:

```bash
# Na pasta do projeto SAEE
psql "postgresql://postgres:SUA_SENHA@localhost:5432/postgres" < supabase/migrations/*.sql
```

Ou copie os arquivos de migration e execute-os pelo Studio.

6. Configure o SAEE para apontar ao Supabase local, editando o `.env` e `client.ts` com as URLs e chaves locais.

### Referências

- [Guia oficial de Self-Hosting do Supabase](https://supabase.com/docs/guides/self-hosting/docker)
- [Repositório Docker do Supabase](https://github.com/supabase/supabase/tree/master/docker)

---

## 15. Backup e Restauração

### 15.1. Backup via Dashboard (Supabase Cloud)

> Disponível apenas no plano **Pro** ou superior.

1. No Supabase Dashboard, vá em **Database** → **Backups**
2. Backups diários são criados automaticamente (retidos por 7 dias)
3. Clique em **Download** para baixar um backup específico

### 15.2. Backup Manual com `pg_dump`

Para qualquer plano (Free ou Pro), use o `pg_dump` para backups manuais:

```bash
# Obter a connection string no Dashboard > Settings > Database
pg_dump "postgresql://postgres:[SENHA]@db.[PROJECT_REF].supabase.co:5432/postgres" \
  --clean \
  --if-exists \
  -F c \
  -f backup_saee_$(date +%Y%m%d).dump
```

### 15.3. Backup do Storage

Os arquivos do Storage (documentos anexados a módulos) devem ser backupeados separadamente:

1. No Dashboard, vá em **Storage** → **Buckets**
2. Baixe manualmente os arquivos importantes
3. Ou use a [API do Storage](https://supabase.com/docs/reference/javascript/storage-from-list) para automação

### 15.4. Restauração

```bash
# Restaurar backup do banco
pg_restore -d "postgresql://postgres:[SENHA]@db.[PROJECT_REF].supabase.co:5432/postgres" \
  --clean \
  --if-exists \
  backup_saee_YYYYMMDD.dump
```

> ⚠️ **ATENÇÃO**: A restauração substituirá todos os dados atuais. Faça um backup do estado atual antes de restaurar.

### 15.5. Rotina de Backup Recomendada

| Frequência | O que | Como |
|------------|-------|------|
| **Diária** | Banco de dados | `pg_dump` automatizado (cron) ou Supabase Pro |
| **Semanal** | Storage (documentos) | Script de download via API |
| **Antes de atualizações** | Banco + Storage | Backup completo manual |

---

## 16. Atualização do Sistema

Quando novas versões do SAEE forem lançadas, siga este procedimento:

### Passo 1: Fazer Backup

```bash
# Backup do banco antes de atualizar
pg_dump "postgresql://postgres:[SENHA]@db.[PROJECT_REF].supabase.co:5432/postgres" \
  -F c -f backup_pre_atualizacao_$(date +%Y%m%d).dump
```

### Passo 2: Atualizar o Código

```bash
cd saee
git pull origin main
```

> ⚠️ Se você fez alterações locais no `client.ts` ou em outros arquivos, pode haver conflitos de merge. Resolva-os mantendo suas configurações locais.

### Passo 3: Atualizar Dependências

```bash
npm install
```

### Passo 4: Aplicar Novas Migrations

```bash
supabase db push
```

### Passo 5: Re-deploy das Edge Functions

```bash
supabase functions deploy
```

### Passo 6: Rebuild e Re-deploy do Frontend

```bash
npm run build
```

Copie os novos arquivos da pasta `dist/` para o servidor de produção (conforme sua opção de hospedagem).

### Resumo do Fluxo de Atualização

```
Backup → git pull → npm install → supabase db push → supabase functions deploy → npm run build → Deploy
```

---

## 17. Troubleshooting

### Problema: "Erro ao conectar ao Supabase"

**Causa**: Credenciais incorretas no `client.ts` ou `.env`.

**Solução**:
1. Verifique se editou o arquivo `src/integrations/supabase/client.ts` com suas credenciais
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
3. Veja os logs da função no Dashboard (**Edge Functions** → `initial-setup` → **Logs**)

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

### Problema: "Usuários não conseguem ativar conta"

**Causa**: Confirmação de email habilitada no Supabase Auth.

**Solução**:
1. Vá em **Authentication** → **Providers** → **Email**
2. **Desmarque** "Confirm email"
3. Salve as alterações

---

### Problema: "Erro de CORS ao acessar de outro domínio"

**Causa**: O frontend está em um domínio diferente do esperado.

**Solução**:
1. Verifique se a URL do frontend está adicionada em **Authentication** → **URL Configuration** → **Redirect URLs**
2. Configure a **Site URL** corretamente

---

## 18. Suporte e Contribuição

### Reportando Bugs

1. Acesse a página de **Issues** no repositório GitHub
2. Clique em **New Issue**
3. Inclua:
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

## ✅ Checklist de Instalação

Use este checklist para garantir que tudo foi configurado:

- [ ] Node.js 18+ instalado
- [ ] Projeto Supabase criado (Cloud ou Self-hosted)
- [ ] Repositório clonado
- [ ] Dependências instaladas (`npm install`)
- [ ] Arquivo `.env` configurado com suas credenciais
- [ ] Arquivo `src/integrations/supabase/client.ts` editado com suas credenciais
- [ ] Arquivo `supabase/config.toml` editado com seu `project_id`
- [ ] Supabase CLI instalado e vinculado
- [ ] Migrations aplicadas (`supabase db push`)
- [ ] Supabase Auth configurado (Site URL, Redirect URLs)
- [ ] Confirmação de email **desabilitada** no Supabase Auth
- [ ] Secrets das Edge Functions configurados
- [ ] Edge Functions deployadas
- [ ] Administrador criado via `/setup`
- [ ] Login bem-sucedido
- [ ] Cursos, usuários e permissões configurados
- [ ] Frontend hospedado em produção (nginx, IIS, Docker ou Nuvem)
- [ ] HTTPS configurado
- [ ] Rotina de backup definida

---

**Parabéns!** 🎉 Se você chegou até aqui, o SAEE está instalado e funcionando na sua instituição.

Cada instituição possui sua instância independente, garantindo total controle sobre os dados dos estudantes e a personalização do sistema conforme suas necessidades.

Para dúvidas ou sugestões, abra uma issue no repositório ou entre em contato com a equipe de desenvolvimento.
