import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CreateUserPayload {
  name: string;
  email: string;
  type: string;
  identifier: string;
  birth_date?: string;
  responsible_id?: string;
  default_role?: 'titular' | 'substituto';
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  console.log('🆕 [CREATE-USER] Iniciando criação de usuário');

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

    // Extrair token de autenticação
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Token de autenticação não fornecido' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Criar cliente com token do usuário para verificar autenticação
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: authHeader }
        }
      }
    );

    // Obter usuário autenticado
    const { data: { user: requestUser }, error: authError } = await supabaseClient.auth.getUser();

    if (authError || !requestUser) {
      console.log('❌ [CREATE-USER] Falha na autenticação:', authError?.message);
      return new Response(
        JSON.stringify({ error: 'Token inválido ou expirado' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('✅ [CREATE-USER] Usuário autenticado');

    // Verificar permissão para criar usuários (usando admin para evitar interferência de RLS)
    const { data: canCreate, error: permError } = await supabaseAdmin.rpc('user_has_permission', {
      p_user_id: requestUser.id,
      p_permission: 'add_user'
    });

    if (permError || !canCreate) {
      console.log('❌ [CREATE-USER] Acesso negado');
      return new Response(
        JSON.stringify({ error: 'Acesso negado. Você não tem permissão para criar usuários.' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Obter dados do body
    const payload: CreateUserPayload = await req.json();
    console.log('📝 [CREATE-USER] Dados recebidos:', { type: payload.type });

    // Validar campos obrigatórios
    if (!payload.name || !payload.email || !payload.type || !payload.identifier) {
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Campos obrigatórios: name, email, type, identifier' 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(payload.email)) {
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Formato de email inválido' 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verificar unicidade de email e identifier
    const { data: byEmail, error: emailCheckError } = await supabaseAdmin
      .from('users').select('email, identifier').eq('email', payload.email).limit(1).maybeSingle();
    if (emailCheckError) throw emailCheckError;
    let existingUser = byEmail;
    if (!existingUser) {
      const { data: byIdent, error: identCheckError } = await supabaseAdmin
        .from('users').select('email, identifier').eq('identifier', String(payload.identifier)).limit(1).maybeSingle();
      if (identCheckError) throw identCheckError;
      existingUser = byIdent;
    }

    if (existingUser) {
      let message = "Usuário já existe";
      if (existingUser.email === payload.email) {
        message = "Este e-mail já está registrado.";
      } else if (existingUser.identifier === payload.identifier) {
        message = "Este identificador (matrícula/CPF) já está registrado.";
      }
      
      return new Response(
        JSON.stringify({ success: false, error: message }),
        { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Gerar senha temporária forte
    const tempPassword = generateStrongPassword();
    console.log('🔐 [CREATE-USER] Senha temporária gerada');

    // PASSO 1: Criar usuário no Auth primeiro (atomicidade)
    console.log('🔧 [CREATE-USER] Criando usuário no Supabase Auth...');
    const { data: authUser, error: createAuthError } = await supabaseAdmin.auth.admin.createUser({
      email: payload.email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: {
        name: payload.name
      }
    });

    if (createAuthError) {
      console.error('❌ [CREATE-USER] Erro ao criar no Auth:', createAuthError);
      throw new Error(`Falha ao criar autenticação: ${createAuthError.message}`);
    }

    console.log('✅ [CREATE-USER] Usuário criado no Auth com ID:', authUser.user.id);

    try {
      // PASSO 2: Criar registro na tabela users
      console.log('🔧 [CREATE-USER] Criando registro na tabela users...');
      const { data: newUser, error: createUserError } = await supabaseAdmin
        .from('users')
        .insert({
          id: authUser.user.id, // Usar mesmo ID do Auth
          name: payload.name,
          type: payload.type,
          identifier: payload.identifier,
          email: payload.email,
          birth_date: payload.birth_date || null,
          responsible_id: payload.responsible_id || null,
          default_role: payload.type === 'Docente' ? (payload.default_role || 'titular') : null,
          force_password_change: true,
          last_password_reset: new Date().toISOString()
        })
        .select()
        .single();

      if (createUserError) {
        console.error('❌ [CREATE-USER] Erro ao criar na tabela users:', createUserError);
        
        // ROLLBACK: Deletar usuário do Auth
        console.log('⏪ [CREATE-USER] Executando rollback - deletando do Auth...');
        await supabaseAdmin.auth.admin.deleteUser(authUser.user.id);
        
        throw new Error(`Falha ao criar registro de usuário: ${createUserError.message}`);
      }

      console.log('✅ [CREATE-USER] Registro criado na tabela users');

      // Registrar em audit_logs
      await supabaseAdmin.from('audit_logs').insert({
        user_id: newUser.id,
        user_email: newUser.email,
        action: 'create_user',
        details: {
          created_by: requestUser.email,
          user_type: payload.type,
          method: 'edge_function_create_user'
        }
      });

      console.log('📝 [CREATE-USER] Auditoria registrada');

      return new Response(
        JSON.stringify({
          success: true,
          user_id: newUser.id,
          temp_password: tempPassword,
          message: 'Usuário criado com sucesso. Repasse a senha temporária ao usuário.'
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );

    } catch (error: any) {
      // Se chegou aqui, houve erro APÓS criar no Auth
      // Tentar deletar do Auth para manter consistência
      console.error('❌ [CREATE-USER] Erro crítico, tentando rollback:', error);
      
      try {
        await supabaseAdmin.auth.admin.deleteUser(authUser.user.id);
        console.log('✅ [CREATE-USER] Rollback executado com sucesso');
      } catch (rollbackError) {
        console.error('❌ [CREATE-USER] FALHA NO ROLLBACK:', rollbackError);
      }
      
      throw error;
    }

  } catch (error: any) {
    console.error('❌ [CREATE-USER] Erro geral:', error);
    return new Response(
      JSON.stringify({ 
        success: false,
        error: error.message 
      }),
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
