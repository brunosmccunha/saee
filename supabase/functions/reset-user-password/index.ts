import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Create Supabase Admin client with service role key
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

    const { userId, newPassword } = await req.json();

    if (!userId || !newPassword) {
      return new Response(
        JSON.stringify({ error: 'userId e newPassword são obrigatórios' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Resetando senha para usuário ID: ${userId}`);

    // 1. Verificar se usuário existe na tabela users
    const { data: userData, error: userError } = await supabaseAdmin
      .from('users')
      .select('email')
      .eq('id', userId)
      .single();

    if (userError || !userData) {
      console.error('Erro ao buscar usuário:', userError);
      return new Response(
        JSON.stringify({ error: 'Usuário não encontrado na tabela users' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 2. Tentar buscar usuário no auth.users pelo ID (mesma chave primária)
    const { data: authUserData, error: getUserError } = await supabaseAdmin.auth.admin.getUserById(userId);

    if (getUserError || !authUserData.user) {
      // Usuário não existe no auth, precisamos criar
      console.log('⚠️ Usuário não existe no auth.users, criando com ID:', userId);
      
      const { data: newAuthUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email: userData.email,
        password: newPassword,
        email_confirm: true,
        user_metadata: {
          created_via: 'reset_password_function'
        }
      });

      if (createError) {
        console.error('❌ Erro ao criar usuário no auth:', createError);
        return new Response(
          JSON.stringify({ error: `Erro ao criar credenciais: ${createError.message}` }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log('✅ Usuário criado no auth com ID:', newAuthUser.user.id);
      
      // IMPORTANTE: Se o ID gerado for diferente, precisamos atualizar a tabela users
      if (newAuthUser.user.id !== userId) {
        console.warn('⚠️ IDs diferentes! Auth:', newAuthUser.user.id, 'Users:', userId);
        // Atualizar o ID na tabela users para manter consistência
        const { error: updateIdError } = await supabaseAdmin
          .from('users')
          .update({ id: newAuthUser.user.id })
          .eq('id', userId);
        
        if (updateIdError) {
          console.error('❌ Erro ao sincronizar IDs:', updateIdError);
        }
      }
    } else {
      // Usuário existe no auth, apenas atualizar senha
      console.log('✅ Atualizando senha do usuário:', userId);
      
      const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
        userId,
        { password: newPassword }
      );

      if (updateError) {
        console.error('❌ Erro ao atualizar senha:', updateError);
        return new Response(
          JSON.stringify({ error: `Erro ao resetar senha: ${updateError.message}` }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log('✅ Senha atualizada com sucesso');
    }

    // 3. Atualizar flag force_password_change na tabela users
    const { error: updateFlagError } = await supabaseAdmin
      .from('users')
      .update({
        force_password_change: true,
        last_password_reset: new Date().toISOString()
      })
      .eq('id', userId);

    if (updateFlagError) {
      console.error('Erro ao atualizar flag:', updateFlagError);
      // Não retorna erro aqui pois a senha já foi resetada com sucesso
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        message: 'Senha resetada com sucesso' 
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Erro na edge function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
