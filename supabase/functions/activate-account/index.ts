import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ActivateAccountRequest {
  code: string;
  email: string;
  password: string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // ✅ FASE 2: Rate Limiting - Verificar tentativas de ativação
    const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0] || 
                     req.headers.get('x-real-ip') || '0.0.0.0';
    
    const { count } = await supabase
      .from('rate_limit_logs')
      .select('*', { count: 'exact', head: true })
      .eq('function_name', 'activate-account')
      .eq('ip_address', clientIp)
      .gte('created_at', new Date(Date.now() - 60000).toISOString());

    if (count && count >= 10) {
      console.log('⚠️ Rate limit excedido para IP:', clientIp);
      return new Response(
        JSON.stringify({ error: 'Muitas tentativas de ativação. Aguarde 1 minuto.' }),
        { status: 429, headers: corsHeaders }
      );
    }

    // Registrar esta tentativa
    await supabase.from('rate_limit_logs').insert({
      function_name: 'activate-account',
      user_email: null,
      ip_address: clientIp
    });

    const { code, email, password } = await req.json() as ActivateAccountRequest;

    // Validar dados
    if (!code || !email || !password) {
      return new Response(
        JSON.stringify({ error: 'Código, email e senha são obrigatórios' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Gerar hash do código para validação
    const encoder = new TextEncoder();
    const data = encoder.encode(code);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const codeHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

    // Validar código usando hash
    const { data: validation, error: validationError } = await supabase
      .rpc('validate_activation_code', { 
        p_code_hash: codeHash
      });

    if (validationError) {
      console.error('Erro ao validar código:', validationError);
      return new Response(
        JSON.stringify({ error: 'Erro ao validar código' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const validationResult = validation[0];

    if (!validationResult.is_valid) {
      // Se código já foi utilizado, significa que a conta já foi ativada
      if (validationResult.error_message?.includes('já foi utilizado')) {
        return new Response(
          JSON.stringify({ 
            error: 'Esta conta já foi ativada anteriormente. Você pode fazer login normalmente com seu email e senha.',
            already_activated: true 
          }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: validationResult.error_message }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verificar se email corresponde
    if (validationResult.user_email.toLowerCase() !== email.toLowerCase()) {
      return new Response(
        JSON.stringify({ error: 'Email não corresponde ao código de ativação' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (typeof password !== 'string' || password.length < 8) {
      return new Response(
        JSON.stringify({ error: 'A senha deve ter pelo menos 8 caracteres' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Consumir o código de forma atômica ANTES de alterar a conta (impede reuso/corrida)
    const { data: claimed, error: claimError } = await supabase
      .from('activation_codes')
      .update({ used_at: new Date().toISOString() })
      .eq('code_hash', codeHash)
      .eq('user_id', validationResult.user_id)
      .is('used_at', null)
      .gt('expires_at', new Date().toISOString())
      .select('id');

    if (claimError || !claimed || claimed.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Código inválido, expirado ou já utilizado' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Criar usuário no auth.users com a senha escolhida
    const { data: authUserData, error: createError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        activated_via_code: true,
        activated_at: new Date().toISOString(),
      },
    });

    let newAuthUser = authUserData;

    if (createError) {
      console.error('Erro ao criar usuário no auth:', createError);
      
      // Se o usuário já existe, atualizar a senha dele e continuar o fluxo normal
      if (createError.message?.includes('already been registered') || createError.code === 'email_exists') {
        console.log('Usuário já existe no auth.users, atualizando senha...');
        
        // Usar o user_id da validação (que vem da tabela users)
        // O validationResult já contém o user_id correto
        const authUserId = validationResult.user_id;
        console.log('Atualizando senha para user_id:', authUserId);
        
        // Atualizar a senha do usuário existente
        const { error: updatePasswordError } = await supabase.auth.admin.updateUserById(
          authUserId,
          { 
            password,
            email_confirm: true,
            user_metadata: {
              activated_via_code: true,
                    reactivated_at: new Date().toISOString(),
            }
          }
        );
        
        if (updatePasswordError) {
          console.error('Erro ao atualizar senha do usuário:', updatePasswordError);
          return new Response(
            JSON.stringify({ error: 'Erro ao atualizar senha', details: updatePasswordError.message }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        
        console.log('Senha atualizada com sucesso para user_id:', authUserId);
        
        // Criar objeto compatível para continuar o fluxo
        newAuthUser = { user: { id: authUserId, email } };
      } else {
        // Outro tipo de erro na criação
        return new Response(
          JSON.stringify({ error: 'Erro ao criar conta de autenticação', details: createError.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }


    // Atualizar tabela users: remover force_password_change e atualizar last_password_reset
    const { error: updateUserError } = await supabase
      .from('users')
      .update({
        force_password_change: false,
        last_password_reset: new Date().toISOString(),
      })
      .eq('id', validationResult.user_id);

    if (updateUserError) {
      console.error('Erro ao atualizar usuário:', updateUserError);
      // Não falhar aqui, pois usuário já foi criado
    }

    // Registrar em audit_logs
    await supabase.from('audit_logs').insert({
      table_name: 'activation_codes',
      action: 'ACTIVATION',
      record_id: validationResult.user_id,
      user_id: validationResult.user_id,
      user_email: email,
      new_data: {
        activated_at: new Date().toISOString(),
        auth_user_id: newAuthUser.user?.id,
      },
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Conta ativada com sucesso! Você já pode fazer login.',
        userId: validationResult.user_id,
        email,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Erro geral:', error);
    return new Response(
      JSON.stringify({ error: 'Erro interno do servidor', details: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
