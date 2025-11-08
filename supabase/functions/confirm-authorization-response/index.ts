import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { requestId, action } = await req.json(); // 'follow' | 'conclude'

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    const { data: { user } } = await supabaseClient.auth.getUser(token);

    if (!user) throw new Error('Unauthorized');

    const { data: userData } = await supabaseClient
      .from('users')
      .select('id')
      .eq('email', user.email)
      .single();

    // Buscar solicitação
    const { data: request } = await supabaseClient
      .from('paee_authorization_requests')
      .select('*, paee_id, response, response_data, responded_by')
      .eq('id', requestId)
      .eq('status', 'authorization_draft')
      .single();

    if (!request) throw new Error('Request not found or already confirmed');

    const isAuthorized = request.response === 'Autorizo';
    const newRequestStatus = isAuthorized ? 'confirmed_authorized' : 'confirmed_denied';
    const newPaeeStatus = isAuthorized ? 'authorized' : 'denied';
    const paeeStatusText = isAuthorized ? 'Autorizado' : 'Não autorizado';

    // Buscar dados do autorizador para o histórico
    const { data: authorizerData } = await supabaseClient
      .from('users')
      .select('id, birth_date')
      .eq('id', request.responded_by)
      .single();

    const authorizerAge = calculateAge(authorizerData?.birth_date || '2000-01-01');

    // Atualizar solicitação
    await supabaseClient
      .from('paee_authorization_requests')
      .update({
        status: newRequestStatus,
        confirmed_by: userData.id,
        confirmed_at: new Date().toISOString(),
      })
      .eq('id', requestId);

    // Atualizar PAEE
    await supabaseClient
      .from('paees')
      .update({
        authorization_status: newPaeeStatus,
        status: paeeStatusText,
        last_authorization_change: new Date().toISOString(),
        requires_reauthorization: false,
      })
      .eq('id', request.paee_id);

    // CRÍTICO: Atualizar o registro de histórico com a confirmação final
    await supabaseClient
      .from('paee_authorization_history')
      .update({
        confirmed: true,
        confirmed_by: userData.id,
        confirmed_at: new Date().toISOString(),
      })
      .eq('paee_id', request.paee_id)
      .eq('authorized_by', request.responded_by)
      .is('confirmed', null)
      .order('created_at', { ascending: false })
      .limit(1);

    // Marcar módulo 2 como completo
    await supabaseClient
      .from('paee_modules')
      .upsert({
        paee_id: request.paee_id,
        module_number: 2,
        module_data: request.response_data,
        completed: true,
      }, {
        onConflict: 'paee_id,module_number'
      });

    // Deletar todas as notificações
    await supabaseClient
      .from('notifications')
      .delete()
      .eq('document_id', request.paee_id)
      .eq('document_type', 'paee');

    return new Response(
      JSON.stringify({ success: true, status: newPaeeStatus }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

function calculateAge(birthDate: string): number {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}
