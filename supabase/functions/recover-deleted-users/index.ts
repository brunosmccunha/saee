import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface RecoverPayload {
  user_ids?: string[];
  all?: boolean;
}

interface RecoveryResult {
  email: string;
  temp_password: string;
  success: boolean;
  error?: string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Autenticar
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Não autenticado');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      throw new Error('Não autenticado');
    }

    // Apenas administradores do sistema podem recuperar contas
    const { data: permsData } = await supabase
      .rpc('get_all_user_permissions_data', { user_email: user.email });
    const hasPermission = !!(permsData?.is_system_admin || permsData?.is_administracao_geral);
    if (!hasPermission) {
      throw new Error('Sem permissão para recuperar usuários');
    }

    const payload: RecoverPayload = await req.json();
    let targetUserIds: string[] = [];

    // Somente usuários realmente dessincronizados (sem conta de acesso) podem ser recuperados
    const { data: desyncAll, error: desyncAllError } = await supabase.rpc('get_desynchronized_users');
    if (desyncAllError) throw desyncAllError;
    const desyncIds = new Set((desyncAll || []).map((u: any) => u.user_id));

    if (payload.all) {
      // Buscar todos os usuários dessincronizados
      const { data: desyncUsers, error: desyncError } = await supabase
        .rpc('get_desynchronized_users');

      if (desyncError) throw desyncError;

      targetUserIds = (desyncUsers || []).map((u: any) => u.user_id);
      console.log(`🔍 [RECOVER] ${targetUserIds.length} usuários dessincronizados encontrados`);
    } else if (payload.user_ids && payload.user_ids.length > 0) {
      targetUserIds = payload.user_ids.filter((id) => typeof id === 'string' && desyncIds.has(id));
      console.log(`🔍 [RECOVER] ${targetUserIds.length} usuários específicos solicitados`);
    } else {
      throw new Error('Nenhum usuário especificado para recuperação');
    }

    const results: RecoveryResult[] = [];

    for (const userId of targetUserIds) {
      console.log(`\n🔄 [RECOVER] Processando ${userId}...`);

      // Buscar dados do usuário
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('id, email, name')
        .eq('id', userId)
        .single();

      if (userError || !userData) {
        console.error(`❌ [RECOVER] Usuário ${userId} não encontrado:`, userError);
        results.push({
          email: 'desconhecido',
          temp_password: '',
          success: false,
          error: 'Usuário não encontrado na tabela users'
        });
        continue;
      }

      // Gerar senha temporária forte
      const tempPassword = generateStrongPassword();

      // Chamar função SQL de recuperação
      const { data: recoveryResult, error: recoveryError } = await supabase
        .rpc('recover_deleted_auth_user', {
          p_user_id: userId,
          p_email: userData.email,
          p_temp_password: tempPassword
        });

      if (recoveryError) {
        console.error(`❌ [RECOVER] Erro ao recuperar ${userId}:`, recoveryError);
        results.push({
          email: userData.email,
          temp_password: '',
          success: false,
          error: recoveryError.message
        });
        continue;
      }

      if (!recoveryResult || !recoveryResult.success) {
        console.error(`❌ [RECOVER] Falha na função SQL para ${userId}:`, recoveryResult?.error);
        results.push({
          email: userData.email,
          temp_password: '',
          success: false,
          error: recoveryResult?.error || 'Erro desconhecido'
        });
        continue;
      }

      // Log de auditoria
      await supabase
        .from('audit_logs')
        .insert({
          user_id: userId,
          action: 'USER_AUTH_RECOVERED',
          table_name: 'auth.users',
          record_id: userId,
          changes: {
            email: userData.email,
            recovered_by: user.email,
            recovered_at: new Date().toISOString()
          }
        });

      console.log(`✅ [RECOVER] ${userId} recuperado com sucesso`);
      results.push({
        email: userData.email,
        temp_password: tempPassword,
        success: true
      });
    }

    const successCount = results.filter(r => r.success).length;
    const failCount = results.filter(r => !r.success).length;

    console.log(`\n📊 [RECOVER] Resultado final: ${successCount} sucesso, ${failCount} falhas`);

    return new Response(
      JSON.stringify({
        success: true,
        total: results.length,
        recovered: successCount,
        failed: failCount,
        results
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('❌ [RECOVER] Erro geral:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});

function generateStrongPassword(): string {
  const length = 16;
  const uppercase = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lowercase = 'abcdefghjkmnpqrstuvwxyz';
  const numbers = '23456789';
  const symbols = '!@#$%&*';
  const all = uppercase + lowercase + numbers + symbols;

  let password = '';
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += symbols[Math.floor(Math.random() * symbols.length)];

  for (let i = password.length; i < length; i++) {
    password += all[Math.floor(Math.random() * all.length)];
  }

  return password.split('').sort(() => Math.random() - 0.5).join('');
}
