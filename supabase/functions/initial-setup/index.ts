import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-setup-token',
};

interface SetupRequest {
  name: string;
  email: string;
  password: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('🚀 [initial-setup] Iniciando setup do primeiro administrador...');

    // Apenas POST é permitido
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Método não permitido' }),
        { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Exige o código de instalação configurado no servidor
    const expectedToken = Deno.env.get('INITIAL_SETUP_TOKEN');
    const providedToken = req.headers.get('x-setup-token') || '';
    if (!expectedToken || expectedToken.length < 16 || providedToken !== expectedToken) {
      return new Response(
        JSON.stringify({ error: 'Configuração inicial desabilitada ou código de instalação inválido' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse do body
    const { name, email, password }: SetupRequest = await req.json();

    // Validações básicas
    if (!name || name.trim().length < 3) {
      return new Response(
        JSON.stringify({ error: 'Nome deve ter pelo menos 3 caracteres' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return new Response(
        JSON.stringify({ error: 'E-mail inválido' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!password || password.length < 8) {
      return new Response(
        JSON.stringify({ error: 'Senha deve ter pelo menos 8 caracteres' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Criar cliente Supabase com service role (admin)
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // 1. Verificar se já existe administrador
    console.log('🔍 [initial-setup] Verificando se já existe administrador...');
    
    const { data: adminGroup, error: groupError } = await supabaseAdmin
      .from('groups')
      .select('id')
      .eq('name', 'Administração Geral')
      .maybeSingle();

    if (groupError) {
      console.error('❌ [initial-setup] Erro ao buscar grupo:', groupError);
      return new Response(
        JSON.stringify({ error: 'Erro ao verificar configuração do sistema' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!adminGroup) {
      console.error('❌ [initial-setup] Grupo "Administração Geral" não encontrado');
      return new Response(
        JSON.stringify({ error: 'Sistema não configurado. Execute as migrations primeiro.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verificar se já existe admin
    // O setup só é permitido enquanto o sistema não tiver NENHUM usuário cadastrado
    const { data: existingAdmins, error: checkError } = await supabaseAdmin
      .from('users')
      .select('id')
      .limit(1);

    if (checkError) {
      console.error('❌ [initial-setup] Erro ao verificar admins:', checkError);
      return new Response(
        JSON.stringify({ error: 'Erro ao verificar administradores existentes' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { data: authPage } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1 });
    if ((existingAdmins && existingAdmins.length > 0) || (authPage?.users?.length ?? 0) > 0) {
      console.warn('⚠️ [initial-setup] Sistema já possui administrador');
      return new Response(
        JSON.stringify({ error: 'Sistema já possui um administrador configurado' }),
        { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 2. Buscar perfil "Administradores"
    console.log('🔍 [initial-setup] Buscando perfil "Administradores"...');
    
    const { data: adminProfile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .eq('name', 'Administradores')
      .eq('group_id', adminGroup.id)
      .maybeSingle();

    if (profileError) {
      console.error('❌ [initial-setup] Erro ao buscar perfil:', profileError);
      return new Response(
        JSON.stringify({ error: 'Erro ao buscar perfil de administrador' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!adminProfile) {
      console.error('❌ [initial-setup] Perfil "Administradores" não encontrado');
      return new Response(
        JSON.stringify({ error: 'Perfil de administrador não configurado. Execute as migrations.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 3. Criar usuário no Supabase Auth
    console.log('👤 [initial-setup] Criando usuário no Supabase Auth...');
    
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: email.trim().toLowerCase(),
      password,
      email_confirm: true, // Já confirma o email automaticamente
      user_metadata: {
        name: name.trim(),
        type: 'Administrador',
      },
    });

    if (authError) {
      console.error('❌ [initial-setup] Erro ao criar usuário auth:', authError);
      
      if (authError.message?.includes('already been registered')) {
        return new Response(
          JSON.stringify({ error: 'Este e-mail já está cadastrado' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: 'Erro ao criar usuário: ' + authError.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const userId = authData.user!.id;
    console.log('✅ [initial-setup] Usuário auth criado:', userId);

    // 4. Criar registro na tabela users
    console.log('📝 [initial-setup] Criando registro na tabela users...');
    
    const { error: userError } = await supabaseAdmin
      .from('users')
      .insert({
        id: userId,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        type: 'Administrador',
        active: true,
        force_password_change: false, // Admin está definindo sua própria senha
      });

    if (userError) {
      console.error('❌ [initial-setup] Erro ao criar user:', userError);
      
      // Rollback: remover do auth
      await supabaseAdmin.auth.admin.deleteUser(userId);
      
      return new Response(
        JSON.stringify({ error: 'Erro ao criar registro de usuário' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 5. Vincular ao grupo "Administração Geral"
    console.log('🔗 [initial-setup] Vinculando ao grupo...');
    
    const { error: groupLinkError } = await supabaseAdmin
      .from('user_groups')
      .insert({
        user_id: userId,
        group_id: adminGroup.id,
      });

    if (groupLinkError) {
      console.error('❌ [initial-setup] Erro ao vincular grupo:', groupLinkError);
      
      // Rollback
      await supabaseAdmin.from('users').delete().eq('id', userId);
      await supabaseAdmin.auth.admin.deleteUser(userId);
      
      return new Response(
        JSON.stringify({ error: 'Erro ao vincular ao grupo de administração' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 6. Vincular ao perfil "Administradores"
    console.log('🔗 [initial-setup] Vinculando ao perfil...');
    
    const { error: profileLinkError } = await supabaseAdmin
      .from('user_profiles')
      .insert({
        user_id: userId,
        profile_id: adminProfile.id,
      });

    if (profileLinkError) {
      console.error('❌ [initial-setup] Erro ao vincular perfil:', profileLinkError);
      
      // Rollback
      await supabaseAdmin.from('user_groups').delete().eq('user_id', userId);
      await supabaseAdmin.from('users').delete().eq('id', userId);
      await supabaseAdmin.auth.admin.deleteUser(userId);
      
      return new Response(
        JSON.stringify({ error: 'Erro ao vincular ao perfil de administrador' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 7. Registrar no audit_logs
    console.log('📋 [initial-setup] Registrando no audit...');
    
    await supabaseAdmin.from('audit_logs').insert({
      action: 'INSERT',
      table_name: 'users',
      record_id: userId,
      user_id: userId,
      user_email: email.trim().toLowerCase(),
      new_data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        type: 'Administrador',
        setup_type: 'initial_setup',
      },
    });

    console.log('🎉 [initial-setup] Setup concluído com sucesso!');

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Administrador criado com sucesso',
        user: {
          id: userId,
          email: email.trim().toLowerCase(),
          name: name.trim(),
        },
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('❌ [initial-setup] Erro inesperado:', error);
    return new Response(
      JSON.stringify({ error: 'Erro interno do servidor' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
