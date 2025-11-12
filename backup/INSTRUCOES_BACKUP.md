# 📦 INSTRUÇÕES DE BACKUP - FASE 0

**Data de Criação**: Use a data atual  
**Projeto Supabase**: iecczpuwbxwhysgwwngd  
**Objetivo**: Backup completo antes das correções de segurança RLS

---

## ✅ CHECKLIST DE EXECUÇÃO

### 1. BACKUP AUTOMÁTICO - PITR (Point-in-Time Recovery)

- [ ] **Acesse**: https://supabase.com/dashboard/project/iecczpuwbxwhysgwwngd/settings/addons
- [ ] **Verifique se PITR está ativo** (seção "Point in Time Recovery")
- [ ] **Se NÃO estiver ativo**: Clique em "Enable PITR"
- [ ] **Confirme**: Anote a data/hora atual como ponto de restauração

> ⏰ **IMPORTANTE**: PITR permite restaurar o banco para qualquer momento nas últimas 7 dias

---

### 2. BACKUP MANUAL - SQL DUMPS

Acesse o SQL Editor: https://supabase.com/dashboard/project/iecczpuwbxwhysgwwngd/sql/new

Execute cada script abaixo e **salve os resultados**:

#### Script 1: Políticas RLS
- [ ] **Arquivo**: `backup/01_backup_rls_policies.sql`
- [ ] **Execute** no SQL Editor
- [ ] **Salve resultado** como: `backup_rls_policies_YYYYMMDD.csv`

#### Script 2: Funções do Banco
- [ ] **Arquivo**: `backup/02_backup_database_functions.sql`
- [ ] **Execute** no SQL Editor
- [ ] **Salve resultado** como: `backup_functions_YYYYMMDD.csv`

#### Script 3: Contagem de Registros
- [ ] **Arquivo**: `backup/03_snapshot_record_counts.sql`
- [ ] **Execute** no SQL Editor
- [ ] **Salve resultado** como: `snapshot_counts_YYYYMMDD.txt`
- [ ] **Anote o total de registros** (para validação futura)

#### Script 4: Usuários de Teste
- [ ] **Arquivo**: `backup/04_test_users_sample.sql`
- [ ] **Execute** no SQL Editor
- [ ] **Salve resultado** como: `test_users_YYYYMMDD.csv`

#### Script 5: Estruturas de Tabelas
- [ ] **Arquivo**: `backup/05_current_table_structures.sql`
- [ ] **Execute** no SQL Editor
- [ ] **Salve resultado** como: `table_structures_YYYYMMDD.csv`

---

### 3. BACKUP DO CÓDIGO - LOVABLE

#### Snapshot via Lovable
- [ ] **Clique** no menu "..." (três pontos) no topo do Lovable
- [ ] **Selecione** "Export Project" ou "Download ZIP"
- [ ] **Salve** como: `projeto_pre_security_YYYYMMDD.zip`

#### Marcar ponto na História
- [ ] **Envie esta mensagem** no chat Lovable: 
  ```
  ✅ CHECKPOINT: BACKUP COMPLETO CRIADO - FASE 0 CONCLUÍDA
  ```
- [ ] **Anote** a data/hora desta mensagem (ponto de restauração)

---

### 4. BACKUP OPCIONAL - GIT

Se você tem acesso ao repositório Git do projeto:

```bash
git tag -a "pre-security-fix-$(date +%Y%m%d)" -m "Backup antes das correções de segurança RLS"
git push origin "pre-security-fix-$(date +%Y%m%d)"
```

- [ ] Tag Git criada e enviada

---

## 📊 VALIDAÇÃO DO BACKUP

Após executar todos os scripts acima, valide:

- [ ] **PITR ativo** no Supabase Dashboard
- [ ] **5 arquivos CSV/TXT salvos** localmente:
  - `backup_rls_policies_YYYYMMDD.csv`
  - `backup_functions_YYYYMMDD.csv`
  - `snapshot_counts_YYYYMMDD.txt`
  - `test_users_YYYYMMDD.csv`
  - `table_structures_YYYYMMDD.csv`
- [ ] **ZIP do projeto** salvo: `projeto_pre_security_YYYYMMDD.zip`
- [ ] **Mensagem de checkpoint** enviada no Lovable

---

## 🔄 COMO USAR ESTE BACKUP

### Restauração Nível 1: PITR (Rápido - 30 min)
```
1. Acesse: https://supabase.com/dashboard/project/iecczpuwbxwhysgwwngd/settings/addons
2. Em "Point in Time Recovery", escolha a data/hora do backup
3. Clique em "Restore to this point"
4. Aguarde conclusão
```

### Restauração Nível 2: Via Lovable History (5 min)
```
1. Acesse "History" no Lovable
2. Localize a mensagem "CHECKPOINT: BACKUP COMPLETO CRIADO"
3. Clique em "Restore"
```

### Restauração Nível 3: Manual Completo (1-2 horas)
```
1. Restaure o projeto via ZIP exportado
2. Execute os scripts salvos no SQL Editor (em ordem reversa)
3. Valide contagens com snapshot_counts_YYYYMMDD.txt
```

---

## ⚠️ NOTAS IMPORTANTES

1. **Não delete os arquivos de backup** até a conclusão total do Cenário 3
2. **PITR é limitado a 7 dias** - faça os backups manuais adicionais
3. **Teste a restauração** em um ambiente de staging primeiro
4. **Documente qualquer erro** durante o processo de backup

---

## 📅 PRÓXIMOS PASSOS

Após concluir TODOS os itens do checklist acima:

✅ **FASE 0 CONCLUÍDA** → Prosseguir para **FASE 1: Políticas RLS para tabela `users`**

---

## 🆘 EM CASO DE PROBLEMAS

Se algo der errado durante o backup:

1. **Não prossiga** para as próximas fases
2. **Documente o erro** (mensagem completa)
3. **Informe no chat** do Lovable com detalhes
4. **Aguarde orientações** antes de continuar

---

**Responsável pelo Backup**: ___________________________  
**Data de Execução**: ___/___/______  
**Hora de Início**: ___:___  
**Hora de Conclusão**: ___:___  
**Status Final**: [ ] Sucesso  [ ] Falha  [ ] Parcial
