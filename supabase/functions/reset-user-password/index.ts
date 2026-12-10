import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';
import { getCaller, isSystemAdmin, getPermissions, json } from '../_shared/authz.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  console.log('🔄 [RESET-PASSWORD] Iniciando reset de senha');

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

    // Exige usuário autenticado com permissão de editar usuários
    const caller = await getCaller(supabaseAdmin, req);
    if (!caller) return json({ error: 'Não autenticado' }, 401, corsHeaders);
    const requestUser = caller.authUser;
    const userEmail = requestUser.email!;

    // Contar requisições nos últimos 60 segundos
    const { count } = await supabaseAdmin
      .from('rate_limit_logs')
      .select('*', { count: 'exact', head: true })
      .eq('function_name', 'reset-user-password')
      .eq('user_email', userEmail)
      .gte('created_at', new Date(Date.now() - 60000).toISOString());

    if (count && count >= 10) {
      console.log('⚠️ Rate limit excedido');
      return new Response(
        JSON.stringify({ error: 'Muitas requisições. Aguarde 1 minuto antes de tentar novamente.' }),
        { status: 429, headers: corsHeaders }
      );
    }

    // Registrar esta requisição
    await supabaseAdmin.from('rate_limit_logs').insert({
      function_name: 'reset-user-password',
      user_email: userEmail,
      ip_address: req.headers.get('x-forwarded-for') || 'unknown'
    });

    const { userId, newPassword } = await req.json();
    console.log('📝 [RESET-PASSWORD] Reset solicitado para userId:', userId);

    if (!userId || !newPassword) {
      return new Response(
        JSON.stringify({ error: 'userId e newPassword são obrigatórios' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (typeof newPassword !== 'string' || newPassword.length < 8) {
      return json({ error: 'A nova senha deve ter pelo menos 8 caracteres' }, 400, corsHeaders);
    }

    const callerIsAdmin = await isSystemAdmin(supabaseAdmin, userEmail);
    if (!callerIsAdmin) {
      const perms = await getPermissions(supabaseAdmin, userEmail);
      const { data: canManage } = await supabaseAdmin.rpc('user_can_manage_user', {
        _manager_id: caller.user.id,
        _target_user_id: userId,
      });
      if (!perms.includes('edit_user') || !canManage) {
        return json({ error: 'Acesso negado' }, 403, corsHeaders);
      }
    }

    // PASSO 1: Buscar email do usuário na tabela users
    const { data: userData, error: userError } = await supabaseAdmin
      .from('users')
      .select('email, id')
      .eq('id', userId)
      .single();

    if (userError || !userData) {
      console.error('❌ [RESET-PASSWORD] Usuário não encontrado na tabela users:', userError);
      return new Response(
        JSON.stringify({ error: 'Usuário não encontrado na tabela users' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('✅ [RESET-PASSWORD] Usuário encontrado');

    // PASSO 2: Tentar atualizar senha diretamente usando o userId fornecido
    console.log('🔧 [RESET-PASSWORD] Tentando atualizar senha com userId:', userId);
    const { data: updateData, error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
      userId,
      { password: newPassword }
    );

    if (!updateError && updateData) {
      console.log('✅ [RESET-PASSWORD] Senha atualizada com sucesso usando userId direto');
      
      // Atualizar flag de troca de senha na tabela users (usando email para segurança)
      await supabaseAdmin
        .from('users')
        .update({
          force_password_change: true,
          last_password_reset: new Date().toISOString()
        })
        .eq('email', userData.email);

      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Senha atualizada com sucesso',
          user_id: userId
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // PASSO 3: Se falhou, buscar usuário no auth.users pelo email
    console.log('⚠️ [RESET-PASSWORD] Falha ao atualizar com userId, buscando por email...');
    
    let authUserId = null;
    let page = 1;
    const perPage = 1000;
    let found = false;

    while (!found && page <= 10) {
      const { data: { users: authUsers }, error: listError } = await supabaseAdmin.auth.admin.listUsers({
        page,
        perPage
      });

      if (listError) {
        console.error('❌ [RESET-PASSWORD] Erro ao listar usuários:', listError);
        break;
      }

      const matchedUser = authUsers.find(u => u.email === userData.email);
      if (matchedUser) {
        authUserId = matchedUser.id;
        found = true;
        console.log('✅ [RESET-PASSWORD] Usuário encontrado no auth por email:', authUserId);
      }

      if (authUsers.length < perPage) break;
      page++;
    }

    if (!authUserId) {
      console.error('❌ [RESET-PASSWORD] Usuário não encontrado no auth.users');
      return new Response(
        JSON.stringify({ 
          error: 'Usuário não encontrado no sistema de autenticação. Execute sincronização de IDs.',
          needsSync: true,
          userId,
          email: userData.email
        }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // PASSO 4: Verificar se IDs estão diferentes (inconsistência detectada)
    if (authUserId !== userId) {
      console.warn('⚠️ [RESET-PASSWORD] INCONSISTÊNCIA DETECTADA!');
      console.warn(`  - ID na tabela users: ${userId}`);
      console.warn(`  - ID no auth.users: ${authUserId}`);
      console.warn('  ⚡ RECOMENDAÇÃO: Execute a função sync-user-ids para corrigir');
      
      // NÃO tentar corrigir automaticamente - apenas logar e continuar
    }

    // PASSO 5: Atualizar senha usando o authUserId correto
    console.log('🔧 [RESET-PASSWORD] Atualizando senha com authUserId:', authUserId);
    const { error: finalUpdateError } = await supabaseAdmin.auth.admin.updateUserById(
      authUserId,
      { password: newPassword }
    );

    if (finalUpdateError) {
      console.error('❌ [RESET-PASSWORD] Erro ao atualizar senha:', finalUpdateError);
      throw new Error(`Erro ao atualizar senha: ${finalUpdateError.message}`);
    }

    console.log('✅ [RESET-PASSWORD] Senha atualizada com sucesso');

    // PASSO 6: Atualizar flags na tabela users (usando email para evitar problemas)
    await supabaseAdmin
      .from('users')
      .update({
        force_password_change: true,
        last_password_reset: new Date().toISOString()
      })
      .eq('email', userData.email);

    console.log('✅ [RESET-PASSWORD] Flags atualizadas na tabela users');

    // ✅ FASE 1: Registrar acesso a dados sensíveis no audit log
    await supabaseAdmin.from('audit_logs').insert({
      table_name: 'users',
      action: 'PASSWORD_RESET',
      record_id: userId,
      user_id: caller.user.id,
      user_email: userEmail,
      new_data: {
        target_user_id: userId,
        target_user_email: userData.email,
        reset_at: new Date().toISOString()
      }
    }).then(({ error: auditError }) => {
      if (auditError) console.error('⚠️ Erro ao registrar audit log:', auditError);
    });

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Senha redefinida com sucesso',
        warning: authUserId !== userId ? 'IDs inconsistentes detectados. Considere executar sync-user-ids.' : null,
        user_id: userId,
        auth_user_id: authUserId
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('❌ [RESET-PASSWORD] Erro geral:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
