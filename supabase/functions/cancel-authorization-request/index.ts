import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { canManagePaee, isPaeeAuthorizer } from '../_shared/authz.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { requestId, cancelledBy } = await req.json();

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
      .select('*, paee_id')
      .eq('id', requestId)
      .single();

    if (!request) throw new Error('Request not found');

    const isManager = !!userData && await canManagePaee(supabaseClient, userData.id, user.email!, request.paee_id);
    const isAuthorizer = !!userData && await isPaeeAuthorizer(supabaseClient, userData.id, request.paee_id);
    const wantsAdmin = cancelledBy === 'admin';
    if ((wantsAdmin && !isManager) || (!wantsAdmin && !isAuthorizer)) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Atualizar status da solicitação para 'cancelled' (NÃO deletar)
    const newStatus = wantsAdmin ? 'cancelled_by_admin' : 'cancelled_by_authorizer';
    await supabaseClient
      .from('paee_authorization_requests')
      .update({
        status: newStatus,
        cancelled_by: userData.id,
        cancelled_at: new Date().toISOString(),
      })
      .eq('id', requestId);

    // Atualizar PAEE - SEMPRE para pending_authorization (estado editável)
    await supabaseClient
      .from('paees')
      .update({ authorization_status: 'pending_authorization' })
      .eq('id', request.paee_id);

    // Deletar notificações
    await supabaseClient
      .from('notifications')
      .delete()
      .eq('document_id', request.paee_id)
      .eq('document_type', 'paee')
      .in('type', ['authorization_required', 'authorization_pending_confirmation', 'authorization_response_pending']);

    // ✅ FASE 1: Registrar cancelamento no audit log
    await supabaseClient.from('audit_logs').insert({
      table_name: 'paee_authorization_requests',
      action: 'CANCEL_AUTHORIZATION_REQUEST',
      record_id: requestId,
      user_id: userData.id,
      user_email: user.email,
      old_data: { status: 'pending_authorization' },
      new_data: { status: newStatus, cancelled_at: new Date().toISOString() }
    }).then(({ error: auditError }) => {
      if (auditError) console.error('⚠️ Erro ao registrar audit log:', auditError);
    });

    return new Response(
      JSON.stringify({ success: true }),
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
