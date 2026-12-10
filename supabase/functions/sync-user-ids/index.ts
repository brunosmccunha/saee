import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SyncResult {
  email: string;
  users_table_id: string;
  old_auth_id: string;
  action: 'synced' | 'skipped' | 'failed';
  reason?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  console.log('🔄 [SYNC-IDS] Iniciando sincronização de IDs');

  try {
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

    // Verificar autenticação
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Não autenticado');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user: requestUser }, error: authError } = await supabaseAdmin.auth.getUser(token);
    
    if (authError || !requestUser) {
      throw new Error('Token inválido');
    }

    // ✅ Verificar se é admin usando a nova função unificada
    const { data: permissionsData } = await supabaseAdmin.rpc('get_all_user_permissions_data', {
      user_email: requestUser.email
    });
    const isAdmin = permissionsData?.is_system_admin || permissionsData?.is_administracao_geral;

    if (!isAdmin) {
      return new Response(
        JSON.stringify({ error: 'Acesso negado. Apenas administradores podem executar sincronização.' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { userEmail, dryRun = false } = await req.json();
    console.log('📝 [SYNC-IDS] Parâmetros:', { specificUser: !!userEmail, dryRun });

    // PASSO 1: Buscar usuários para sincronizar
    let usersToSync = [];

    if (userEmail) {
      // Sincronizar apenas um usuário específico
      const { data: user, error } = await supabaseAdmin
        .from('users')
        .select('id, email, name')
        .eq('email', userEmail)
        .single();

      if (error || !user) {
        return new Response(
          JSON.stringify({ error: 'Usuário não encontrado' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      usersToSync = [user];
    } else {
      // Sincronizar todos os usuários
      const { data: users, error } = await supabaseAdmin
        .from('users')
        .select('id, email, name');

      if (error) {
        throw error;
      }

      usersToSync = users;
    }

    console.log(`📊 [SYNC-IDS] Total de usuários a verificar: ${usersToSync.length}`);

    // PASSO 2: Buscar todos auth.users
    const authUsersMap = new Map<string, string>(); // email -> id
    let page = 1;
    const perPage = 1000;
    let hasMore = true;

    while (hasMore) {
      const { data: { users: authUsers }, error: listError } = await supabaseAdmin.auth.admin.listUsers({
        page,
        perPage
      });

      if (listError) {
        console.error('❌ [SYNC-IDS] Erro ao listar auth.users:', listError);
        break;
      }

      authUsers.forEach(u => {
        if (u.email) {
          authUsersMap.set(u.email, u.id);
        }
      });

      hasMore = authUsers.length === perPage;
      page++;
    }

    // PASSO 3: Processar cada usuário
    const results: SyncResult[] = [];

    for (const user of usersToSync) {
      const authId = authUsersMap.get(user.email);

      if (!authId) {
        results.push({
          email: user.email,
          users_table_id: user.id,
          old_auth_id: 'none',
          action: 'skipped',
          reason: 'Usuário não existe no auth.users'
        });
        continue;
      }

      if (authId === user.id) {
        results.push({
          email: user.email,
          users_table_id: user.id,
          old_auth_id: authId,
          action: 'skipped',
          reason: 'IDs já estão sincronizados'
        });
        continue;
      }

      console.log(`⚠️ [SYNC-IDS] Inconsistência detectada para ${user.id}`);
      console.log(`  - ID na tabela users: ${user.id}`);
      console.log(`  - ID no auth.users: ${authId}`);

      if (dryRun) {
        results.push({
          email: user.email,
          users_table_id: user.id,
          old_auth_id: authId,
          action: 'skipped',
          reason: 'Modo dry-run ativado'
        });
        continue;
      }

      try {
        // ESTRATÉGIA: Deletar auth.users antigo e recriar com ID correto
        console.log(`🔧 [SYNC-IDS] Deletando registro antigo do auth.users (${authId})...`);
        await supabaseAdmin.auth.admin.deleteUser(authId);
        console.log('✅ [SYNC-IDS] Registro antigo deletado');

        // Gerar senha temporária
        const tempPassword = generateStrongPassword();

        // Recriar usuário com ID correto da tabela users
        console.log(`🔧 [SYNC-IDS] Recriando usuário com ID correto (${user.id})...`);
        const { error: createError } = await supabaseAdmin.auth.admin.createUser({
          id: user.id, // Usar ID da tabela users
          email: user.email,
          password: tempPassword,
          email_confirm: true,
          user_metadata: {
            name: user.name
          }
        });

        if (createError) {
          throw createError;
        }

        console.log('✅ [SYNC-IDS] Usuário recriado com ID sincronizado');

        // Atualizar flags de senha
        // A senha temporária gerada deve ser encaminhada manualmente pelo administrador
        await supabaseAdmin
          .from('users')
          .update({
            force_password_change: true,
            last_password_reset: new Date().toISOString()
          })
          .eq('email', user.email);

        console.log(`✅ [SYNC-IDS] Senha temporária gerada. Deve ser encaminhada manualmente pelo administrador.`);

        // ✅ FASE 1: Registrar sincronização de IDs no audit log
        await supabaseAdmin.from('audit_logs').insert({
          table_name: 'users',
          action: 'SYNC_USER_IDS',
          record_id: user.id,
          user_id: requestUser.id,
          user_email: requestUser.email,
          old_data: { old_auth_id: authId },
          new_data: { 
            new_auth_id: user.id,
            user_email: user.email,
            synced_at: new Date().toISOString()
          }
        }).then(({ error: auditError }) => {
          if (auditError) console.error('⚠️ Erro ao registrar audit log:', auditError);
        });

        results.push({
          email: user.email,
          users_table_id: user.id,
          old_auth_id: authId,
          action: 'synced'
        });

        console.log(`✅ [SYNC-IDS] Sincronização concluída para ${user.id}`);

      } catch (error: any) {
        console.error(`❌ [SYNC-IDS] Erro ao sincronizar ${user.id}:`, error);
        results.push({
          email: user.email,
          users_table_id: user.id,
          old_auth_id: authId,
          action: 'failed',
          reason: error.message
        });
      }
    }

    // PASSO 4: Gerar relatório
    const summary = {
      total_checked: results.length,
      synced: results.filter(r => r.action === 'synced').length,
      skipped: results.filter(r => r.action === 'skipped').length,
      failed: results.filter(r => r.action === 'failed').length,
      dry_run: dryRun
    };

    console.log('✅ [SYNC-IDS] Processo concluído:', summary);

    return new Response(
      JSON.stringify({
        summary,
        results,
        message: dryRun 
          ? 'Simulação concluída. Execute novamente sem dryRun para aplicar mudanças.'
          : 'Sincronização concluída. Senhas temporárias devem ser encaminhadas manualmente pelo administrador aos usuários afetados.'
      }, null, 2),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('❌ [SYNC-IDS] Erro geral:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

function generateStrongPassword(): string {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const symbols = '!@#$%&*';

  const getRandomChar = (chars: string) => chars[Math.floor(Math.random() * chars.length)];

  let password = '';
  
  for (let i = 0; i < 4; i++) {
    password += getRandomChar(uppercase);
    password += getRandomChar(lowercase);
    password += getRandomChar(numbers);
    password += getRandomChar(symbols);
  }

  return password.split('').sort(() => Math.random() - 0.5).join('');
}
