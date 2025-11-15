import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface BatchGenerateRequest {
  userIds: string[];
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

    // Verificar se é admin
    const { data: isAdmin } = await supabase.rpc('is_system_admin', { user_email: user.email });
    
    if (!isAdmin) {
      return new Response(
        JSON.stringify({ error: 'Apenas administradores podem gerar códigos em lote' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { userIds, expiresInDays = 30 } = await req.json() as BatchGenerateRequest;

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Lista de userIds é obrigatória' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Buscar usuários
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id, email, name, identifier')
      .in('id', userIds);

    if (usersError) {
      return new Response(
        JSON.stringify({ error: 'Erro ao buscar usuários' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresInDays);

    const results = [];
    const errors = [];

    // Gerar códigos para cada usuário
    for (const targetUser of users) {
      try {
        // Gerar código único
        const { data: codeData } = await supabase.rpc('generate_unique_activation_code');
        const code = codeData;

        // Inserir código
        const { error: insertError } = await supabase
          .from('activation_codes')
          .insert({
            code,
            user_id: targetUser.id,
            expires_at: expiresAt.toISOString(),
            created_by: user.id,
          });

        if (insertError) {
          errors.push({
            userId: targetUser.id,
            email: targetUser.email,
            error: 'Erro ao criar código',
          });
          continue;
        }

        results.push({
          userId: targetUser.id,
          email: targetUser.email,
          name: targetUser.name,
          identifier: targetUser.identifier,
          code,
          expiresAt: expiresAt.toISOString(),
        });

      } catch (error) {
        errors.push({
          userId: targetUser.id,
          email: targetUser.email,
          error: error.message,
        });
      }
    }

    // Registrar em audit_logs
    await supabase.from('audit_logs').insert({
      table_name: 'activation_codes',
      action: 'BATCH_INSERT',
      record_id: user.id,
      user_id: user.id,
      user_email: user.email,
      new_data: {
        total_requested: userIds.length,
        total_generated: results.length,
        total_errors: errors.length,
        expires_at: expiresAt.toISOString(),
      },
    });

    // Gerar CSV
    const csvHeader = 'Email,Nome,Identificador,Código,Expira em,Link de Ativação\n';
    const csvRows = results.map(r => 
      `${r.email},"${r.name}",${r.identifier},${r.code},${new Date(r.expiresAt).toLocaleDateString('pt-BR')},"${req.headers.get('origin')}/ativar-conta?code=${r.code}"`
    ).join('\n');
    const csvContent = csvHeader + csvRows;

    return new Response(
      JSON.stringify({
        success: true,
        total: userIds.length,
        generated: results.length,
        errors: errors.length,
        results,
        errors: errors.length > 0 ? errors : undefined,
        csv: csvContent,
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
