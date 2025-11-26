import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface InconsistentUser {
  email: string;
  users_table_id: string;
  auth_users_id: string | null;
  has_auth_record: boolean;
  user_profiles_count: number;
  user_bonds_count: number;
  paees_count: number;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  console.log('🔍 [DIAGNOSE] Iniciando diagnóstico de sincronização de IDs');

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

    // Verificar autenticação (apenas admins)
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
        JSON.stringify({ error: 'Acesso negado. Apenas administradores podem executar diagnóstico.' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('✅ [DIAGNOSE] Admin verificado:', requestUser.email);

    // PASSO 1: Buscar todos os usuários da tabela users
    const { data: usersData, error: usersError } = await supabaseAdmin
      .from('users')
      .select('id, email, name');

    if (usersError) {
      throw usersError;
    }

    console.log(`📊 [DIAGNOSE] Total de usuários na tabela users: ${usersData.length}`);

    // ✅ FASE 1: Registrar diagnóstico de sincronização
    await supabaseAdmin.from('audit_logs').insert({
      table_name: 'users',
      action: 'DIAGNOSE_USER_SYNC',
      record_id: 'system',
      user_id: requestUser.id,
      user_email: requestUser.email,
      new_data: {
        total_users_checked: usersData.length,
        timestamp: new Date().toISOString()
      }
    }).then(({ error: auditError }) => {
      if (auditError) console.error('⚠️ Erro ao registrar audit log:', auditError);
    });

    // PASSO 2: Buscar todos os usuários do auth.users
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
        console.error('❌ [DIAGNOSE] Erro ao listar auth.users:', listError);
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

    console.log(`📊 [DIAGNOSE] Total de usuários no auth.users: ${authUsersMap.size}`);

    // PASSO 3: Identificar inconsistências
    const inconsistentUsers: InconsistentUser[] = [];
    const missingInAuth: string[] = [];

    for (const user of usersData) {
      const authId = authUsersMap.get(user.email);
      
      if (!authId) {
        missingInAuth.push(user.email);
        continue;
      }

      if (authId !== user.id) {
        // Buscar contagem de registros relacionados
        const { count: profilesCount } = await supabaseAdmin
          .from('user_profiles')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);

        const { count: bondsCount } = await supabaseAdmin
          .from('user_bonds')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);

        const { count: paeesCount } = await supabaseAdmin
          .from('paees')
          .select('*', { count: 'exact', head: true })
          .eq('student_id', user.id);

        inconsistentUsers.push({
          email: user.email,
          users_table_id: user.id,
          auth_users_id: authId,
          has_auth_record: true,
          user_profiles_count: profilesCount || 0,
          user_bonds_count: bondsCount || 0,
          paees_count: paeesCount || 0
        });
      }
    }

    console.log(`⚠️ [DIAGNOSE] Inconsistências encontradas: ${inconsistentUsers.length}`);
    console.log(`⚠️ [DIAGNOSE] Usuários sem registro no Auth: ${missingInAuth.length}`);

    // PASSO 4: Gerar relatório
    const report = {
      summary: {
        total_users: usersData.length,
        total_auth_users: authUsersMap.size,
        inconsistent_users: inconsistentUsers.length,
        missing_in_auth: missingInAuth.length,
        healthy_users: usersData.length - inconsistentUsers.length - missingInAuth.length
      },
      inconsistent_users: inconsistentUsers.map(u => ({
        ...u,
        severity: u.user_profiles_count > 0 || u.user_bonds_count > 0 || u.paees_count > 0 ? 'HIGH' : 'MEDIUM',
        recommendation: 'Execute sync-user-ids para corrigir'
      })),
      missing_in_auth_users: missingInAuth.map(email => ({
        email,
        severity: 'CRITICAL',
        recommendation: 'Execute sync-users-auth para criar registro no Auth'
      })),
      next_steps: [
        inconsistentUsers.length > 0 ? 'Execute sync-user-ids para corrigir IDs inconsistentes' : null,
        missingInAuth.length > 0 ? 'Execute sync-users-auth para criar usuários faltantes no Auth' : null
      ].filter(Boolean)
    };

    console.log('✅ [DIAGNOSE] Diagnóstico concluído');

    return new Response(
      JSON.stringify(report, null, 2),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('❌ [DIAGNOSE] Erro:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
