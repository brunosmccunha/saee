# 🔧 Plano de Correção Completo - Problemas de Sessão e RLS

**Data:** 2025-11-17  
**Objetivo:** Resolver 5 problemas críticos que causam travamento, troca de usuário e timeout

---

## 📋 Resumo dos Problemas

1. **Recursão Infinita RLS** - `is_group_admin_via_profiles` causa loop
2. **SessionLock Não Validado** - Permite troca não autorizada de usuário
3. **Hard Refresh Ineficaz** - Limpa storage DEPOIS da sessão ser restaurada
4. **Timeout Sem Logout** - Sistema trava mas não desloga
5. **UserGroupContext Falha Silenciosamente** - Erros de query não são tratados

---

## 🎯 PROBLEMA 1: Recursão Infinita RLS

### Diagnóstico
```sql
-- ❌ FUNÇÃO ATUAL (CAUSA RECURSÃO)
CREATE OR REPLACE FUNCTION is_group_admin_via_profiles(_user_id uuid, _group_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up          -- ⚠️ PROBLEMA: Consulta user_profiles
    JOIN profiles p ON up.profile_id = p.id
    WHERE up.user_id = _user_id
      AND p.group_id = _group_id
      AND p.profile_type IN ('group_admin', 'clai_admin', 'system_admin')
  );
$$;

-- ❌ POLÍTICA QUE USA A FUNÇÃO (CAUSA RECURSÃO)
CREATE POLICY "admins_manage_profiles" ON user_profiles
FOR ALL
USING (
  -- ...
  EXISTS (
    SELECT 1 
    FROM profiles p_target
    WHERE p_target.id = user_profiles.profile_id
      AND is_group_admin_via_profiles(auth.uid(), p_target.group_id)  -- ⚠️ RECURSÃO!
  )
);
```

**Por que causa recursão?**
1. A política `admins_manage_profiles` em `user_profiles` chama `is_group_admin_via_profiles()`
2. `is_group_admin_via_profiles()` faz SELECT em `user_profiles`
3. Esse SELECT aciona a política `admins_manage_profiles` novamente
4. Loop infinito! 🔄

### Solução

**Opção A: Usar tabela auxiliar (RECOMENDADO)**

Criar uma tabela `user_roles_cache` SEM RLS que armazena os papéis do usuário:

```sql
-- 1. Criar tabela cache SEM RLS
CREATE TABLE user_roles_cache (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  is_system_admin BOOLEAN DEFAULT FALSE,
  is_clai_admin BOOLEAN DEFAULT FALSE,
  is_group_admin BOOLEAN DEFAULT FALSE,
  group_id UUID REFERENCES groups(id),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- NÃO HABILITAR RLS nesta tabela!
-- ALTER TABLE user_roles_cache ENABLE ROW LEVEL SECURITY; -- ❌ NÃO FAZER

-- 2. Criar função que atualiza o cache
CREATE OR REPLACE FUNCTION update_user_roles_cache()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Deletar entrada antiga
  DELETE FROM user_roles_cache WHERE user_id = NEW.user_id;
  
  -- Inserir nova entrada
  INSERT INTO user_roles_cache (user_id, is_system_admin, is_clai_admin, is_group_admin, group_id)
  SELECT 
    NEW.user_id,
    BOOL_OR(p.profile_type = 'system_admin'),
    BOOL_OR(p.profile_type = 'clai_admin'),
    BOOL_OR(p.profile_type = 'group_admin'),
    MAX(p.group_id)
  FROM profiles p
  WHERE p.id = NEW.profile_id
  GROUP BY NEW.user_id;
  
  RETURN NEW;
END;
$$;

-- 3. Criar trigger para atualizar cache
CREATE TRIGGER trigger_update_user_roles_cache
AFTER INSERT OR UPDATE ON user_profiles
FOR EACH ROW
EXECUTE FUNCTION update_user_roles_cache();

-- 4. Popular cache inicial
INSERT INTO user_roles_cache (user_id, is_system_admin, is_clai_admin, is_group_admin, group_id)
SELECT 
  up.user_id,
  BOOL_OR(p.profile_type = 'system_admin'),
  BOOL_OR(p.profile_type = 'clai_admin'),
  BOOL_OR(p.profile_type = 'group_admin'),
  MAX(p.group_id)
FROM user_profiles up
JOIN profiles p ON up.profile_id = p.id
GROUP BY up.user_id;

-- 5. Nova função SEM RECURSÃO
CREATE OR REPLACE FUNCTION is_group_admin_via_cache(_user_id uuid, _group_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_roles_cache urc  -- ✅ SEM RLS, SEM RECURSÃO
    WHERE urc.user_id = _user_id
      AND (
        urc.is_system_admin = TRUE
        OR urc.is_clai_admin = TRUE
        OR (urc.is_group_admin = TRUE AND urc.group_id = _group_id)
      )
  );
$$;

-- 6. Atualizar política
DROP POLICY IF EXISTS "admins_manage_profiles" ON user_profiles;

CREATE POLICY "admins_manage_profiles" ON user_profiles
FOR ALL
USING (
  has_role(auth.uid(), 'system_admin'::app_role) 
  OR has_role(auth.uid(), 'clai_admin'::app_role)
  OR EXISTS (
    SELECT 1 
    FROM profiles p_target
    WHERE p_target.id = user_profiles.profile_id
      AND is_group_admin_via_cache(auth.uid(), p_target.group_id)  -- ✅ USA CACHE
  )
);
```

**Opção B: Simplificar política (ALTERNATIVA)**

Se a tabela cache for muito complexa, simplesmente remover a parte problemática:

```sql
DROP POLICY IF EXISTS "admins_manage_profiles" ON user_profiles;

CREATE POLICY "admins_manage_profiles" ON user_profiles
FOR ALL
USING (
  -- Apenas system_admin e clai_admin (sem verificação de group_admin)
  has_role(auth.uid(), 'system_admin'::app_role) 
  OR has_role(auth.uid(), 'clai_admin'::app_role)
);
```

### Arquivos a Modificar
- **Supabase Migration:** Criar `20251117_fix_rls_recursion.sql`

### Teste
```sql
-- Deve retornar sem erro
SELECT * FROM user_profiles WHERE user_id = 'some-uuid';

-- Verificar cache
SELECT * FROM user_roles_cache;
```

---

## 🎯 PROBLEMA 2: SessionLock Não Validado

### Diagnóstico
O código `SessionLock.isValid()` existe mas **nunca é chamado** em `AuthContext.tsx`:

```typescript
// ❌ CÓDIGO ATUAL - SessionLock.lock() é chamado mas .isValid() NÃO
useEffect(() => {
  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    async (event, session) => {
      if (session?.user?.email) {
        SessionLock.lock(session.user.email);  // ✅ Trava
        // ❌ MAS NUNCA VERIFICA SE É O USUÁRIO CORRETO!
      }
    }
  );
}, []);
```

**Resultado:** Jacqueline → Hard Refresh → Aparece Alysson (cache de outra sessão)

### Solução

```typescript
// ✅ ADICIONAR VALIDAÇÃO NO onAuthStateChange
useEffect(() => {
  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    async (event, session) => {
      console.log('🔐 [AuthContext] onAuthStateChange:', { event, email: session?.user?.email });

      // ✅ VALIDAÇÃO CRÍTICA: Verificar se é o usuário esperado
      if (session?.user?.email) {
        const isValid = SessionLock.isValid(session.user.email);
        
        if (!isValid) {
          console.error('❌ [AuthContext] SessionLock inválido! Forçando logout.', {
            expected: SessionLock.getLock()?.email,
            received: session.user.email
          });
          
          // ✅ LOGOUT FORÇADO
          await supabase.auth.signOut();
          SessionLock.unlock();
          setUser(null);
          setSession(null);
          toast.error('Sessão inválida detectada. Faça login novamente.');
          return;
        }
        
        // ✅ Sessão válida, atualizar trava
        SessionLock.lock(session.user.email);
      }
      
      // Continuar com lógica normal...
      setSession(session);
      setUser(session?.user ?? null);
    }
  );

  return () => subscription.unsubscribe();
}, []);
```

### Arquivos a Modificar
- `src/context/AuthContext.tsx`

### Teste
1. Logar como Jacqueline
2. Abrir DevTools → Application → Local Storage
3. Alterar manualmente `saee-session-lock` para outro email
4. Fazer hard refresh (Ctrl+Shift+R)
5. **Esperado:** Logout automático + toast de erro

---

## 🎯 PROBLEMA 3: Hard Refresh Ineficaz

### Diagnóstico

```typescript
// ❌ ORDEM ATUAL (ERRADA)
useEffect(() => {
  // 1️⃣ onAuthStateChange dispara PRIMEIRO
  const { data: { subscription } } = supabase.auth.onAuthStateChange(...);
  
  // 2️⃣ Hard refresh detectado DEPOIS (tarde demais!)
  const navigationEntries = performance.getEntriesByType('navigation');
  if (navigationEntries[0]?.type === 'reload') {
    cleanupLocalStorage();  // ⚠️ Limpa DEPOIS da sessão já estar restaurada
  }
}, []);
```

**Resultado:** UI carrega Alysson antes de limpar o cache

### Solução

```typescript
// ✅ DETECTAR HARD REFRESH ANTES DE TUDO
const [isHardRefresh] = useState(() => {
  const navigationEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  const isReload = navigationEntries[0]?.type === 'reload';
  
  if (isReload) {
    console.warn('🔄 [AuthContext] Hard refresh detectado! Limpando storage...');
    cleanupLocalStorage();
    SessionLock.unlock();
  }
  
  return isReload;
});

useEffect(() => {
  // ✅ BLOQUEAR QUERIES SE HARD REFRESH
  if (isHardRefresh) {
    console.log('⏸️ [AuthContext] Hard refresh - aguardando nova autenticação');
    return;
  }

  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    async (event, session) => {
      // Lógica normal...
    }
  );

  return () => subscription.unsubscribe();
}, [isHardRefresh]);
```

### Arquivos a Modificar
- `src/context/AuthContext.tsx`

### Teste
1. Logar como Jacqueline
2. Hard refresh (Ctrl+Shift+R)
3. **Esperado:** Tela de login (sem flash de Alysson)

---

## 🎯 PROBLEMA 4: Timeout Sem Logout

### Diagnóstico

```typescript
// ❌ CÓDIGO ATUAL
const fetchUserData = async (userId: string) => {
  const timeoutId = setTimeout(() => {
    console.error('⏱️ Timeout de 30s - forçando loading=false');
    setLoading(false);  // ⚠️ Apenas seta false, não faz logout!
  }, 30000);
  
  // Query pode nunca retornar...
};
```

**Resultado:** UI trava, loading=false, mas usuário continua "logado" sem dados

### Solução

```typescript
// ✅ TIMEOUT COM LOGOUT FORÇADO
const fetchUserData = async (userId: string) => {
  const timeoutId = setTimeout(async () => {
    console.error('❌ [AuthContext] Timeout de 30s atingido! Forçando logout...');
    
    // ✅ LOGOUT COMPLETO
    await supabase.auth.signOut();
    SessionLock.unlock();
    setUser(null);
    setSession(null);
    setLoading(false);
    
    toast.error('Tempo esgotado ao carregar dados. Faça login novamente.');
    navigate('/login');
  }, 30000);

  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    clearTimeout(timeoutId);  // ✅ Limpar timeout se sucesso

    if (error) throw error;
    return data;
  } catch (error) {
    clearTimeout(timeoutId);
    console.error('❌ [fetchUserData] Erro:', error);
    
    // ✅ LOGOUT EM CASO DE ERRO CRÍTICO
    await supabase.auth.signOut();
    SessionLock.unlock();
    setUser(null);
    setSession(null);
    
    throw error;
  }
};
```

### Arquivos a Modificar
- `src/context/AuthContext.tsx`

### Teste
1. Simular query lenta (bloquear rede no DevTools)
2. Aguardar 30 segundos
3. **Esperado:** Logout automático + redirect para /login

---

## 🎯 PROBLEMA 5: UserGroupContext Falha Silenciosamente

### Diagnóstico

```typescript
// ❌ CÓDIGO ATUAL
const { data, error } = await supabase
  .from('user_profiles')
  .select('profile_id, profiles(group_id, profile_type, name)')
  .eq('user_id', userId)
  .single();

if (error || !data) {
  console.log('⚠️ Usuário sem grupo associado');  // ⚠️ ESCONDE ERRO DE RLS!
  return;
}
```

**Resultado:** Erro de RLS recursão é tratado como "sem grupo" → UI quebra silenciosamente

### Solução

```typescript
// ✅ DIFERENCIAR ERRO DE QUERY vs SEM DADOS
const { data, error } = await supabase
  .from('user_profiles')
  .select('profile_id, profiles(group_id, profile_type, name)')
  .eq('user_id', userId)
  .single();

if (error) {
  // ✅ ERRO DE QUERY (RLS, timeout, etc)
  console.error('❌ [UserGroupContext] Erro ao buscar perfil:', error);
  
  if (error.code === 'PGRST301') {
    // Infinite recursion detected
    toast.error('Erro crítico: Recursão infinita detectada. Contate o administrador.');
  } else {
    toast.error('Erro ao carregar permissões. Faça login novamente.');
  }
  
  // ✅ LOGOUT FORÇADO
  await supabase.auth.signOut();
  SessionLock.unlock();
  return;
}

if (!data) {
  // ✅ SEM DADOS (usuário realmente sem grupo)
  console.warn('⚠️ [UserGroupContext] Usuário sem grupo associado');
  toast.warning('Seu usuário não possui grupo. Contate o administrador.');
  return;
}
```

### Arquivos a Modificar
- `src/context/UserGroupContext.tsx`

### Teste
1. Criar usuário sem perfil
2. **Esperado:** Toast "Usuário sem grupo" (não "Erro crítico")
3. Simular erro RLS
4. **Esperado:** Toast "Recursão infinita" + logout

---

## 📦 Ordem de Implementação

### Fase 1: Correção RLS (CRÍTICO)
1. ✅ Criar migration `20251117_fix_rls_recursion.sql`
2. ✅ Implementar tabela `user_roles_cache`
3. ✅ Testar queries em `user_profiles`

### Fase 2: Validação de Sessão
4. ✅ Adicionar `SessionLock.isValid()` em `AuthContext.tsx`
5. ✅ Adicionar detecção de hard refresh ANTES de `onAuthStateChange`
6. ✅ Testar troca de usuário manual

### Fase 3: Timeout e Erro Handling
7. ✅ Adicionar logout em timeout de `fetchUserData`
8. ✅ Melhorar tratamento de erros em `UserGroupContext`
9. ✅ Testar timeout de 30s

### Fase 4: Testes Integrados
10. ✅ Teste completo: Login → Hard Refresh → Logout
11. ✅ Teste de troca de usuário forçada
12. ✅ Teste de timeout com rede lenta

---

## 🧪 Checklist de Testes

- [ ] Login normal funciona
- [ ] Hard refresh não troca usuário
- [ ] Timeout de 30s causa logout
- [ ] Erro de RLS é detectado e tratado
- [ ] SessionLock bloqueia usuário diferente
- [ ] Dashboard carrega sem travar
- [ ] Permissões são carregadas corretamente
- [ ] Toast de erro aparece em falhas críticas

---

## 📝 Notas Importantes

1. **RLS Recursion** é o problema RAIZ - resolver primeiro
2. **SessionLock** deve ser validado em TODA mudança de auth
3. **Hard Refresh** deve limpar storage ANTES de restaurar sessão
4. **Timeouts** devem SEMPRE causar logout, nunca apenas `loading=false`
5. **Erros** devem ser EXPLÍCITOS, nunca silenciosos

---

## 🚀 Próximos Passos

Após implementar este plano:
1. Testar em ambiente de desenvolvimento
2. Validar com usuários reais (Jacqueline, Alysson)
3. Monitorar logs por 48h
4. Documentar comportamento esperado

---

**Fim do Plano de Correção Completo**
