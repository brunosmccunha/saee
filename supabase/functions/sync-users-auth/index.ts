import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SyncResult {
  total_users: number;
  users_in_auth: number;
  orphan_users: number;
  synced_users: Array<{ email: string; name: string; temp_password: string }>;
  failed_users: Array<{ email: string; name: string; error: string }>;
  execution_time: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const startTime = Date.now();
  console.log('🔄 [SYNC-USERS-AUTH] Iniciando sincronização de usuários');

  try {
    // Criar cliente Supabase com permissões de admin
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    // Parse do body para verificar se é sincronização de usuário específico
    let specificEmail: string | null = null;
    let requiresAuth = true;
    
    try {
      const body = await req.json();
      specificEmail = body.email || null;
      // Se tem email específico, não requer autenticação de admin (auto-sync no login)
      requiresAuth = !specificEmail;
    } catch {
      // Sem body, é sincronização completa - requer auth
      requiresAuth = true;
    }

    // Verificar autenticação apenas se necessário
    if (requiresAuth) {
      const authHeader = req.headers.get('Authorization');
      if (!authHeader) {
        throw new Error('Não autenticado');
      }

      const token = authHeader.replace('Bearer ', '');
      const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);
      
      if (authError || !user) {
        throw new Error('Token inválido');
      }

      // ✅ Verificar se é admin usando a nova função unificada
      const { data: permissionsData, error: adminError } = await supabaseAdmin.rpc('get_all_user_permissions_data', {
        user_email: user.email
      });
      
      if (adminError) {
        console.log('❌ [SYNC-USERS-AUTH] Erro ao verificar permissões:', adminError);
        return new Response(
          JSON.stringify({ error: 'Erro ao verificar permissões de administrador.' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Verificar se é admin (ambas as flags são equivalentes agora)
      const isAdmin = permissionsData?.is_system_admin || permissionsData?.is_administracao_geral;
      
      if (!isAdmin) {
        console.log('❌ [SYNC-USERS-AUTH] Acesso negado para:', user.email);
        return new Response(
          JSON.stringify({ error: 'Acesso negado. Apenas administradores do sistema podem executar esta função.' }),
          { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log('✅ [SYNC-USERS-AUTH] Verificação de admin OK:', user.email);
    } else {
      console.log('🔓 [SYNC-USERS-AUTH] Sincronização automática para:', specificEmail);
    }

    // 1. Buscar usuários da tabela users (todos ou específico)
    let query = supabaseAdmin
      .from('users')
      .select('id, name, email, type, identifier');
    
    if (specificEmail) {
      query = query.eq('email', specificEmail);
    } else {
      query = query.order('created_at', { ascending: true });
    }

    const { data: allUsers, error: usersError } = await query;

    if (usersError) {
      throw usersError;
    }

    if (!allUsers || allUsers.length === 0) {
      console.log('⚠️ [SYNC-USERS-AUTH] Nenhum usuário encontrado');
      return new Response(
        JSON.stringify({ 
          total_users: 0,
          users_in_auth: 0,
          orphan_users: 0,
          synced_users: [],
          failed_users: [],
          execution_time: '0s'
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`📊 [SYNC-USERS-AUTH] Total de usuários para verificar: ${allUsers.length}`);

    const result: SyncResult = {
      total_users: allUsers.length,
      users_in_auth: 0,
      orphan_users: 0,
      synced_users: [],
      failed_users: []
    };

    // 2. Buscar TODOS os usuários do auth.users COM PAGINAÇÃO (ANTES DO LOOP)
    console.log('🔍 [SYNC-USERS-AUTH] Buscando todos os usuários do Auth com paginação...');
    const allAuthUsers: any[] = [];
    let page = 1;
    const perPage = 1000; // Máximo permitido pela API do Supabase
    
    while (true) {
      const { data: authPageData, error: authListError } = await supabaseAdmin.auth.admin.listUsers({
        page,
        perPage
      });
      
      if (authListError) {
        console.error('❌ Erro ao listar usuários do Auth:', authListError);
        throw authListError;
      }
      
      allAuthUsers.push(...authPageData.users);
      console.log(`📄 [SYNC-USERS-AUTH] Página ${page}: ${authPageData.users.length} usuários carregados`);
      
      // Se retornou menos que perPage, não há mais páginas
      if (authPageData.users.length < perPage) break;
      page++;
    }
    
    console.log(`✅ [SYNC-USERS-AUTH] Total de usuários no Auth: ${allAuthUsers.length}`);
    
    // 3. Criar Set de emails para busca O(1) eficiente
    const authEmailsSet = new Set(
      allAuthUsers
        .map(u => u.email?.toLowerCase())
        .filter(email => email) // Remover nulls/undefined
    );
    
    console.log(`📋 [SYNC-USERS-AUTH] Set de emails criado com ${authEmailsSet.size} emails únicos`);

    // 4. Verificar cada usuário contra a lista completa de auth.users
    const orphanUsers = [];
    
    for (const user of allUsers) {
      const userEmailLower = user.email?.toLowerCase();
      const existsInAuth = authEmailsSet.has(userEmailLower);

      if (existsInAuth) {
        result.users_in_auth++;
        console.log(`✅ Usuário ${user.email} existe no Auth`);
      } else {
        orphanUsers.push(user);
        result.orphan_users++;
        console.log(`⚠️ Usuário órfão encontrado: ${user.email} (NÃO está em ${authEmailsSet.size} emails do Auth)`);
      }
    }

    console.log(`🔍 [SYNC-USERS-AUTH] Usuários órfãos encontrados: ${orphanUsers.length}`);

    // 3. Sincronizar cada usuário órfão
    for (const user of orphanUsers) {
      try {
        // Gerar senha temporária forte
        const tempPassword = generateStrongPassword();

        console.log(`🔧 [SYNC-USERS-AUTH] Criando usuário no Auth: ${user.email}`);

        // Criar usuário no Auth
        const { data: createdUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
          email: user.email,
          password: tempPassword,
          email_confirm: true, // Confirma email automaticamente
          user_metadata: {
            name: user.name
          }
        });

        if (createError) {
          throw createError;
        }

        console.log(`✅ [SYNC-USERS-AUTH] Usuário criado no Auth com sucesso: ${user.email}`);

        // Atualizar force_password_change e last_password_reset
        const { error: updateError } = await supabaseAdmin
          .from('users')
          .update({
            force_password_change: true,
            last_password_reset: new Date().toISOString()
          })
          .eq('id', user.id);

        if (updateError) {
          console.error('❌ Erro ao atualizar flags do usuário:', updateError);
        }

        // Registrar em audit_logs
        await supabaseAdmin.from('audit_logs').insert({
          user_id: user.id,
          user_email: user.email,
          action: 'sync_user_to_auth',
          details: {
            synced_by: user.email,
            reason: 'Sincronização automática - usuário existia em users mas não em auth.users'
          }
        });

        result.synced_users.push({
          email: user.email,
          name: user.name,
          temp_password: tempPassword
        });

        console.log(`📝 [SYNC-USERS-AUTH] Auditoria registrada para: ${user.email}`);

      } catch (error: any) {
        console.error(`❌ [SYNC-USERS-AUTH] Falha ao sincronizar ${user.email}:`, error.message);
        result.failed_users.push({
          email: user.email,
          name: user.name,
          error: error.message
        });
      }
    }

    const endTime = Date.now();
    result.execution_time = `${((endTime - startTime) / 1000).toFixed(2)}s`;

    console.log('✅ [SYNC-USERS-AUTH] Sincronização concluída');
    console.log(`📊 Estatísticas:`);
    console.log(`   - Total de usuários: ${result.total_users}`);
    console.log(`   - Usuários no Auth: ${result.users_in_auth}`);
    console.log(`   - Usuários órfãos: ${result.orphan_users}`);
    console.log(`   - Sincronizados com sucesso: ${result.synced_users.length}`);
    console.log(`   - Falhas: ${result.failed_users.length}`);
    console.log(`   - Tempo de execução: ${result.execution_time}`);

    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('❌ [SYNC-USERS-AUTH] Erro geral:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

/**
 * Gera uma senha temporária forte com 16 caracteres
 * - 4 maiúsculas
 * - 4 minúsculas  
 * - 4 números
 * - 4 símbolos
 */
function generateStrongPassword(): string {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const symbols = '!@#$%&*';

  const getRandomChar = (chars: string) => chars[Math.floor(Math.random() * chars.length)];

  let password = '';
  
  // Adicionar 4 de cada tipo
  for (let i = 0; i < 4; i++) {
    password += getRandomChar(uppercase);
    password += getRandomChar(lowercase);
    password += getRandomChar(numbers);
    password += getRandomChar(symbols);
  }

  // Embaralhar a senha
  return password.split('').sort(() => Math.random() - 0.5).join('');
}
