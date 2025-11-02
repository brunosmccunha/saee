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

    // 1. Buscar email do usuário
    const { data: userData, error: userError } = await supabaseAdmin
      .from('users')
      .select('email')
      .eq('id', userId)
      .single();

    if (userError || !userData) {
      console.error('Erro ao buscar usuário:', userError);
      return new Response(
        JSON.stringify({ error: 'Usuário não encontrado' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 2. Buscar usuário no auth.users pelo email
    const { data: { users }, error: listError } = await supabaseAdmin.auth.admin.listUsers();
    
    if (listError) {
      console.error('Erro ao listar usuários:', listError);
      return new Response(
        JSON.stringify({ error: 'Erro ao buscar credenciais do usuário' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const authUser = users.find(u => u.email === userData.email);

    if (!authUser) {
      // Se o usuário não existe no auth.users, criar
      console.log('Usuário não existe no auth, criando...');
      
      const { data: newAuthUser, error: signUpError } = await supabaseAdmin.auth.admin.createUser({
        email: userData.email,
        password: newPassword,
        email_confirm: true, // Auto-confirmar email
      });

      if (signUpError) {
        console.error('Erro ao criar usuário no auth:', signUpError);
        return new Response(
          JSON.stringify({ error: `Erro ao criar credenciais: ${signUpError.message}` }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log('Usuário criado no auth com sucesso:', newAuthUser.user.id);
    } else {
      // Atualizar senha do usuário existente
      console.log('Atualizando senha do usuário existente:', authUser.id);
      
      const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
        authUser.id,
        { password: newPassword }
      );

      if (updateError) {
        console.error('Erro ao atualizar senha:', updateError);
        return new Response(
          JSON.stringify({ error: `Erro ao resetar senha: ${updateError.message}` }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log('Senha atualizada com sucesso');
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
