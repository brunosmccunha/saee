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

interface BatchGenerateRequest {
  userIds: string[];
  expiresInDays?: number;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('[batch-generate-codes] Iniciando função');
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Verificar autenticação
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error('[batch-generate-codes] Sem header de autorização');
      return new Response(
        JSON.stringify({ error: 'Não autorizado' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      console.error('[batch-generate-codes] Erro de autenticação:', authError);
      return new Response(
        JSON.stringify({ error: 'Não autorizado' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('[batch-generate-codes] Usuário autenticado');

    // ✅ Verificar se é admin usando a nova função unificada
    const { data: permissionsData } = await supabase.rpc('get_all_user_permissions_data', { user_email: user.email });
    const isAdmin = permissionsData?.is_system_admin || permissionsData?.is_administracao_geral;
    
    console.log('[batch-generate-codes] Verificação admin:', isAdmin);
    
    if (!isAdmin) {
      console.error('[batch-generate-codes] Usuário não é admin');
      return new Response(
        JSON.stringify({ error: 'Apenas administradores podem gerar códigos em lote' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { userIds, expiresInDays = 30 } = await req.json() as BatchGenerateRequest;

    console.log('[batch-generate-codes] Payload recebido:', { 
      totalUserIds: userIds?.length, 
      expiresInDays 
    });

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      console.error('[batch-generate-codes] Lista de userIds inválida');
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
      console.error('[batch-generate-codes] Erro ao buscar usuários:', usersError);
      return new Response(
        JSON.stringify({ error: 'Erro ao buscar usuários', details: usersError.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('[batch-generate-codes] Usuários encontrados:', users?.length);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresInDays);

    const results = [];
    const errors = [];

    // Gerar códigos para cada usuário
    for (const targetUser of users) {
      try {
        console.log('[batch-generate-codes] Gerando código para:', targetUser.id);
        
        // Gerar código único
        const { data: codeData } = await supabase.rpc('generate_unique_activation_code');
        const code = codeData;
        const codeHash = await hashCode(code);

        // Inserir código
        const { error: insertError } = await supabase
          .from('activation_codes')
          .insert({
            code_hash: codeHash,
            user_id: targetUser.id,
            expires_at: expiresAt.toISOString(),
            created_by: user.id,
          });

        if (insertError) {
          console.error('[batch-generate-codes] Erro ao inserir código para', targetUser.id, ':', insertError);
          errors.push({
            userId: targetUser.id,
            userEmail: targetUser.email,
            userName: targetUser.name,
            error: `Erro ao criar código: ${insertError.message}`,
          });
          continue;
        }

        results.push({
          userId: targetUser.id,
          userEmail: targetUser.email,
          userName: targetUser.name,
          identifier: targetUser.identifier,
          code,
          expiresAt: expiresAt.toISOString(),
        });

      } catch (error) {
        console.error('[batch-generate-codes] Exceção ao processar', targetUser.id, ':', error);
        errors.push({
          userId: targetUser.id,
          userEmail: targetUser.email,
          userName: targetUser.name,
          error: error.message,
        });
      }
    }

    console.log('[batch-generate-codes] Resultado final:', { 
      total: userIds.length, 
      generated: results.length, 
      errors: errors.length 
    });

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

    // Combinar resultados de sucesso e falha em um único array
    const allResults = [
      ...results.map(r => ({
        userId: r.userId,
        userName: r.userName,
        userEmail: r.userEmail,
        code: r.code,
        activationUrl: `${req.headers.get('origin')}/ativar-conta?code=${r.code}`,
        expiresAt: r.expiresAt,
      })),
      ...errors.map(e => ({
        userId: e.userId,
        userName: e.userName,
        userEmail: e.userEmail,
        error: e.error,
      }))
    ];

    // Gerar CSV apenas para os códigos gerados com sucesso
    const csvHeader = 'Email,Nome,Identificador,Código,Expira em,Link de Ativação\n';
    const csvCell = (value: unknown): string => {
      let v = value === null || value === undefined ? '' : String(value);
      if (/^[=+\-@\t\r]/.test(v)) v = `'${v}`;
      return `"${v.replace(/"/g, '""')}"`;
    };
    const origin = req.headers.get('origin') || '';
    const csvRows = results.map(r => [
      r.userEmail,
      r.userName,
      r.identifier,
      r.code,
      new Date(r.expiresAt).toLocaleDateString('pt-BR'),
      `${origin}/ativar-conta?code=${encodeURIComponent(r.code)}`,
    ].map(csvCell).join(',')).join('\n');
    const csvContent = csvHeader + csvRows;

    return new Response(
      JSON.stringify({
        success: true,
        total: userIds.length,
        generated: results.length,
        errors: errors.length,
        results: allResults,
        csv: csvContent,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('[batch-generate-codes] Erro geral:', error);
    console.error('[batch-generate-codes] Stack:', error.stack);
    return new Response(
      JSON.stringify({ error: 'Erro interno do servidor', details: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
