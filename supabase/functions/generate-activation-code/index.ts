import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Função para fazer hash SHA-256
async function hashCode(code: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(code);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

interface GenerateCodeRequest {
  userId: string;
  expiresInDays?: number;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Verificar autenticação
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Não autorizado' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Não autorizado' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ✅ Verificar se é admin usando a nova função unificada
    const { data: permissionsData } = await supabase.rpc('get_all_user_permissions_data', { user_email: user.email });
    const isAdmin = permissionsData?.is_system_admin || permissionsData?.is_administracao_geral;
    
    if (!isAdmin) {
      return new Response(
        JSON.stringify({ error: 'Apenas administradores podem gerar códigos de ativação' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { userId, expiresInDays = 30 } = await req.json() as GenerateCodeRequest;

    // Validar userId
    if (!userId) {
      return new Response(
        JSON.stringify({ error: 'userId é obrigatório' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verificar se usuário existe
    const { data: targetUser, error: userError } = await supabase
      .from('users')
      .select('id, email, name')
      .eq('id', userId)
      .single();

    if (userError || !targetUser) {
      return new Response(
        JSON.stringify({ error: 'Usuário não encontrado' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Gerar código único usando a função do banco
    const { data: codeData, error: codeError } = await supabase
      .rpc('generate_unique_activation_code');

    if (codeError || !codeData) {
      console.error('Erro ao gerar código:', codeError);
      return new Response(
        JSON.stringify({ error: 'Erro ao gerar código único' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const code = codeData;
    const codeHash = await hashCode(code);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresInDays);

    // Inserir código na tabela
    const { data: activationCode, error: insertError } = await supabase
      .from('activation_codes')
      .insert({
        code_hash: codeHash,
        user_id: userId,
        expires_at: expiresAt.toISOString(),
        created_by: user.id,
      })
      .select()
      .single();

    if (insertError) {
      console.error('Erro ao inserir código:', insertError);
      return new Response(
        JSON.stringify({ error: 'Erro ao criar código de ativação' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Registrar em audit_logs
    await supabase.from('audit_logs').insert({
      table_name: 'activation_codes',
      action: 'INSERT',
      record_id: activationCode.id,
      user_id: user.id,
      user_email: user.email,
      new_data: {
        code,
        user_id: userId,
        user_email: targetUser.email,
        user_name: targetUser.name,
        expires_at: expiresAt.toISOString(),
      },
    });

    return new Response(
      JSON.stringify({
        success: true,
        code,
        userId,
        userEmail: targetUser.email,
        userName: targetUser.name,
        expiresAt: expiresAt.toISOString(),
        activationUrl: `${req.headers.get('origin')}/ativar-conta?code=${code}`,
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
