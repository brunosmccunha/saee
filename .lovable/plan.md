

## Plano: Reescrever INSTALACAO.md com Self-Hosting e Correções Críticas

### Resumo das Alterações

Reescrita completa do `INSTALACAO.md` adicionando seções faltantes e corrigindo lacunas críticas que impediriam uma instituição de instalar o sistema de forma independente.

### Alterações Principais

**1. Correção Crítica: client.ts hardcoded (nova seção 5.3)**
- O arquivo `src/integrations/supabase/client.ts` tem URL e chave Anon **hardcoded** (não lê do `.env`). O guia precisa instruir o usuário a editar este arquivo manualmente com as credenciais do seu Supabase.

**2. Nova seção: Configuração do Supabase Auth (entre seções 7 e 8)**
- Configurar **Site URL** em Authentication > URL Configuration
- Adicionar **Redirect URLs** permitidas
- **Desabilitar "Confirm email"** em Authentication > Providers > Email (o SAEE usa fluxo próprio com códigos de ativação)

**3. Nova seção: Atualizar config.toml (entre seções 6 e 7)**
- Instruir o usuário a editar `supabase/config.toml` trocando o `project_id` pelo seu

**4. Opções de Hospedagem expandidas (seção 12)**

Reorganizar em 5 opções:

- **Opção A: VPS Linux (nginx)** - já existe, melhorar com instruções de firewall e systemd
- **Opção B: VPS Windows (IIS)** - NOVA: configuração do IIS com URL Rewrite e `web.config` para SPA routing
- **Opção C: Docker** - NOVA: Dockerfile com nginx + build estático, docker-compose.yml
- **Opção D: Nuvem (Vercel/Netlify)** - consolidar as duas opções existentes
- **Opção E: Lovable** - manter como está

**5. Nova seção: Self-Hosting Completo (Supabase + Frontend)**
- Instruções para rodar Supabase localmente via `supabase start` (Docker obrigatório)
- Alternativa: Supabase self-hosted com docker-compose oficial
- Mapeamento das variáveis locais vs cloud
- Quando usar self-hosted vs cloud

**6. Nova seção: Backup e Restauração**
- Backup via Dashboard (Database > Backups)
- Backup manual com `pg_dump`
- Backup do Storage
- Restauração

**7. Nova seção: Atualização do Sistema**
- `git pull` para atualizações
- `npm install` para dependências
- `supabase db push` para novas migrations
- Re-deploy das edge functions
- Rebuild e re-deploy do frontend

**8. Limites do Supabase Free vs Pro (adição na seção 3)**
- 500MB banco, 1GB storage, 500K invocações/mês no Free
- Recomendação de Pro para produção institucional

**9. Checklist atualizado**
- Incluir novos passos: edição do client.ts, configuração do Auth, config.toml

### Arquivo Alterado

| Arquivo | Alteração |
|---------|-----------|
| `INSTALACAO.md` | Reescrita completa (~950 linhas) |

### Estrutura Final do Índice

1. Visão Geral
2. Pré-requisitos
3. Criação do Projeto Supabase (+ limites Free/Pro)
4. Clonando o Repositório
5. Configuração do Projeto Local (`.env` + `client.ts` + `config.toml`)
6. Instalação do Supabase CLI
7. Aplicando as Migrations
8. Configuração do Supabase Auth
9. Configurando os Secrets das Edge Functions
10. Deploy das Edge Functions
11. Primeiro Acesso - Criando o Administrador
12. Configuração Inicial do Sistema
13. Opções de Hospedagem do Frontend (Linux/nginx, Windows/IIS, Docker, Nuvem, Lovable)
14. Self-Hosting Completo (Supabase Local)
15. Backup e Restauração
16. Atualização do Sistema
17. Troubleshooting
18. Suporte e Contribuição

