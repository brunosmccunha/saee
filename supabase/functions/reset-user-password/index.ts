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

    console.log(`📧 Email do usuário: ${userData.email}`);

    // 2. Buscar usuário no auth.users PELO EMAIL (não pelo ID, pois pode haver inconsistência)
    const { data: { users: authUsers }, error: listError } = await supabaseAdmin.auth.admin.listUsers();
    
    if (listError) {
      console.error('❌ Erro ao listar usuários:', listError);
      return new Response(
        JSON.stringify({ error: 'Erro ao buscar credenciais do usuário' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Procurar usuário pelo email
    const authUser = authUsers.find(u => u.email === userData.email);

    if (!authUser) {
      // Usuário não existe no auth, criar novo
      console.log('⚠️ Usuário não existe no auth.users, criando...');
      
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
      
      // CRÍTICO: Sincronizar ID entre tabelas
      if (newAuthUser.user.id !== userId) {
        console.warn(`⚠️ Sincronizando IDs - Auth: ${newAuthUser.user.id}, Users: ${userId}`);
        const { error: updateIdError } = await supabaseAdmin
          .from('users')
          .update({ id: newAuthUser.user.id })
          .eq('id', userId);
        
        if (updateIdError) {
          console.error('❌ Erro ao sincronizar IDs:', updateIdError);
        } else {
          console.log('✅ IDs sincronizados com sucesso');
        }
      }
    } else {
      // Usuário existe no auth, verificar se IDs são diferentes
      if (authUser.id !== userId) {
        console.warn(`⚠️ INCONSISTÊNCIA DETECTADA - Auth ID: ${authUser.id}, Users ID: ${userId}`);
        console.log('🔧 Corrigindo inconsistência de ID na tabela users...');
        
        // Atualizar ID na tabela users para corresponder ao auth
        const { error: syncError } = await supabaseAdmin
          .from('users')
          .update({ id: authUser.id })
          .eq('id', userId);
        
        if (syncError) {
          console.error('❌ Erro ao sincronizar ID:', syncError);
        } else {
          console.log('✅ ID sincronizado com auth.users');
        }
      }

      // Atualizar senha
      console.log('🔄 Atualizando senha no auth.users...');
      
      const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
        authUser.id, // Usar ID do auth, não da tabela users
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

    // 3. Atualizar flag force_password_change na tabela users (usar email para buscar, caso ID tenha mudado)
    const { error: updateFlagError } = await supabaseAdmin
      .from('users')
      .update({
        force_password_change: true,
        last_password_reset: new Date().toISOString()
      })
      .eq('email', userData.email); // Usar email ao invés de ID

    if (updateFlagError) {
      console.error('❌ Erro ao atualizar flag:', updateFlagError);
      // Não retorna erro aqui pois a senha já foi resetada com sucesso
    } else {
      console.log('✅ Flag de alteração de senha atualizada');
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
