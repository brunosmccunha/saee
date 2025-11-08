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
    const { paeeId, authorized, notes, authorizerType } = await req.json();

    console.log('[Edge] Processing authorization:', { paeeId, authorized, authorizerType });

    // Service role bypassa RLS
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // 1. Buscar usuário atual
    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    const { data: { user } } = await supabaseClient.auth.getUser(token);

    if (!user) {
      console.error('[Edge] Unauthorized: no user');
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { 
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    console.log('[Edge] User:', user.email);

    // 2. Buscar dados do usuário
    const { data: userData } = await supabaseClient
      .from('users')
      .select('id, birth_date')
      .eq('email', user.email)
      .single();

    if (!userData) {
      console.error('[Edge] User not found in database');
      return new Response(JSON.stringify({ error: 'User not found' }), { 
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    console.log('[Edge] User data:', userData.id);

    // 3. Calcular idade
    const birthDate = new Date(userData.birth_date);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    console.log('[Edge] Calculated age:', age);

    // 4. Inserir no histórico
    const { error: historyError } = await supabaseClient
      .from('paee_authorization_history')
      .insert({
        paee_id: paeeId,
        authorized_by: userData.id,
        authorized: authorized,
        authorizer_was_minor: age < 18,
        authorizer_age_at_time: age,
        authorizer_type: authorizerType,
        notes: notes,
      });

    if (historyError) {
      console.error('[Edge] History insert error:', historyError);
      throw historyError;
    }

    console.log('[Edge] ✅ History inserted');

    // 5. ✅ ATUALIZAR STATUS DO PAEE (com service role = bypassa RLS)
    const newStatus = authorized ? 'authorized' : 'denied';
    const { error: updateError } = await supabaseClient
      .from('paees')
      .update({
        authorization_status: newStatus,
        last_authorization_change: new Date().toISOString(),
        status: authorized ? 'Autorizado' : 'Não autorizado',
        requires_reauthorization: false,
      })
      .eq('id', paeeId);

    if (updateError) {
      console.error('[Edge] PAEE update error:', updateError);
      throw updateError;
    }

    console.log(`[Edge] ✅ PAEE ${paeeId} status updated to ${newStatus}`);

    // 6. Se autorizado, marcar módulo 2 como completo
    if (authorized) {
      const { error: moduleError } = await supabaseClient
        .from('paee_modules')
        .upsert({
          paee_id: paeeId,
          module_number: 2,
          module_data: { authorized, notes, authorizerType },
          completed: true
        }, {
          onConflict: 'paee_id,module_number'
        });

      if (moduleError) {
        console.error('[Edge] Module update error:', moduleError);
      } else {
        console.log('[Edge] ✅ Module 2 marked as complete');
      }
    }

    return new Response(
      JSON.stringify({ success: true, status: newStatus }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('[Edge] Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
