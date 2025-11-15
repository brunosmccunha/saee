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

    const { code, email, password } = await req.json() as ActivateAccountRequest;

    // Validar dados
    if (!code || !email || !password) {
      return new Response(
        JSON.stringify({ error: 'Código, email e senha são obrigatórios' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validar código usando função do banco
    const { data: validation, error: validationError } = await supabase
      .rpc('validate_activation_code', { p_code: code });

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

    // Criar usuário no auth.users com a senha escolhida
    const { data: newAuthUser, error: createError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        activated_via_code: true,
        activation_code: code,
        activated_at: new Date().toISOString(),
      },
    });

    if (createError) {
      console.error('Erro ao criar usuário no auth:', createError);
      
      // Se o usuário já existe, atualizar a senha dele e continuar o fluxo normal
      if (createError.message?.includes('already been registered') || createError.code === 'email_exists') {
        console.log('Usuário já existe no auth.users, atualizando senha...');
        
        // Buscar o usuário existente pelo email
        const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
        
        if (listError) {
          console.error('Erro ao listar usuários:', listError);
          return new Response(
            JSON.stringify({ error: 'Erro ao verificar usuário existente' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        
        const existingAuthUser = users?.find(u => u.email?.toLowerCase() === email.toLowerCase());
        
        if (!existingAuthUser) {
          console.error('Usuário não encontrado na listagem');
          return new Response(
            JSON.stringify({ error: 'Erro ao localizar usuário' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        
        // Atualizar a senha do usuário existente
        const { error: updatePasswordError } = await supabase.auth.admin.updateUserById(
          existingAuthUser.id,
          { 
            password,
            email_confirm: true,
            user_metadata: {
              ...existingAuthUser.user_metadata,
              activated_via_code: true,
              activation_code: code,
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
        
        console.log('Senha atualizada com sucesso, continuando fluxo normal...');
        
        // Continuar com o fluxo normal usando o usuário existente
        // (marcar código como usado, atualizar tabela users, etc.)
        // Criar objeto compatível com newAuthUser para reutilizar código
        newAuthUser = { user: existingAuthUser };
      } else {
        // Outro tipo de erro na criação
        return new Response(
          JSON.stringify({ error: 'Erro ao criar conta de autenticação', details: createError.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // CRÍTICO: Marcar código como usado IMEDIATAMENTE após criar usuário
    const { error: markUsedError } = await supabase
      .from('activation_codes')
      .update({ used_at: new Date().toISOString() })
      .eq('code', code);

    if (markUsedError) {
      console.error('ERRO CRÍTICO ao marcar código como usado:', markUsedError);
      // Não falhar aqui, pois usuário já foi criado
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
        code,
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
