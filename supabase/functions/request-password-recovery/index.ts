import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { userIdentifier } = await req.json();

    console.log('🔒 [Password Recovery] Request received for identifier:', userIdentifier?.substring(0, 3) + '***');

    if (!userIdentifier || userIdentifier.trim() === '') {
      console.warn('⚠️ [Password Recovery] Empty identifier provided');
      // CRÍTICO: Retornar mensagem genérica mesmo para erro de validação
      return new Response(
        JSON.stringify({ 
          success: true,
          message: 'Se o identificador for válido, um administrador será notificado em breve.' 
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Capturar IP real do cliente
    const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0] || 
                     req.headers.get('x-real-ip') || 
                     '0.0.0.0';

    console.log('📍 [Password Recovery] Client IP:', clientIp);

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Validar rate limit por IP antes de inserir
    const { data: rateLimitOk, error: rateLimitError } = await supabaseAdmin.rpc(
      'check_password_recovery_rate_limit',
      { p_ip: clientIp }
    );

    if (rateLimitError) {
      console.error('❌ [Password Recovery] Rate limit check error:', rateLimitError);
    }

    if (!rateLimitOk) {
      console.warn('⏱️ [Password Recovery] Rate limit exceeded for IP:', clientIp);
      // CRÍTICO: Mesmo com rate limit, retornar mensagem genérica
      return new Response(
        JSON.stringify({ 
          success: true,
          message: 'Se o identificador for válido, um administrador será notificado em breve.' 
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Inserir solicitação com IP capturado
    const { error: insertError } = await supabaseAdmin
      .from('password_recovery_requests')
      .insert({
        user_identifier: userIdentifier.trim(),
        status: 'pending',
        request_ip: clientIp
      });

    if (insertError) {
      console.error('❌ [Password Recovery] Insert error:', insertError.message);
      
      // CRÍTICO: Não revelar se o erro é de rate limit, validação ou outro
      // Sempre retornar mensagem genérica de sucesso
      return new Response(
        JSON.stringify({ 
          success: true,
          message: 'Se o identificador for válido, um administrador será notificado em breve.' 
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('✅ [Password Recovery] Request created successfully');

    // CRÍTICO: Sempre retornar sucesso, mesmo que o identificador não exista
    // Isso previne enumeração de usuários
    return new Response(
      JSON.stringify({ 
        success: true,
        message: 'Se o identificador for válido, um administrador será notificado em breve.' 
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('❌ [Password Recovery] Unexpected error:', error);
    
    // CRÍTICO: Retornar mensagem genérica mesmo em erro inesperado
    // Nunca revelar detalhes do erro ao cliente
    return new Response(
      JSON.stringify({ 
        success: true,
        message: 'Se o identificador for válido, um administrador será notificado em breve.' 
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
