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
    const { requestId, response, responseData } = await req.json();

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
      .select('id, birth_date')
      .eq('email', user.email)
      .single();

    // ✅ FASE 1: Registrar acesso a birth_date
    const age = calculateAge(userData.birth_date);
    await supabaseClient.from('audit_logs').insert({
      table_name: 'users',
      action: 'VIEW_USER_SENSITIVE_DATA',
      record_id: userData.id,
      user_id: userData.id,
      user_email: user.email,
      new_data: {
        context: 'respond_authorization',
        fields_accessed: ['birth_date'],
        calculated_age: age
      }
    }).then(({ error: auditError }) => {
      if (auditError) console.error('⚠️ Erro ao registrar audit log:', auditError);
    });

    // Buscar solicitação
    const { data: request } = await supabaseClient
      .from('paee_authorization_requests')
      .select('*, paee_id')
      .eq('id', requestId)
      .in('status', ['pending_authorization', 'cancelled_by_authorizer'])
      .single();

    if (!request) throw new Error('Request not found or already answered');

    if (!userData || !(await isPaeeAuthorizer(supabaseClient, userData.id, request.paee_id))) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (typeof response !== 'string' || response.length > 50) throw new Error('Invalid response');

    // Atualizar solicitação
    await supabaseClient
      .from('paee_authorization_requests')
      .update({
        status: 'authorization_draft',
        response: response,
        response_data: responseData,
        responded_by: userData.id,
        responded_at: new Date().toISOString(),
      })
      .eq('id', requestId);

    // Atualizar PAEE
    await supabaseClient
      .from('paees')
      .update({ authorization_status: 'authorization_draft' })
      .eq('id', request.paee_id);

    // Inserir no histórico
    await supabaseClient
      .from('paee_authorization_history')
      .insert({
        paee_id: request.paee_id,
        authorized_by: userData.id,
        authorized: response === 'authorized',
        authorizer_was_minor: age < 18,
        authorizer_age_at_time: age,
        authorizer_type: age < 18 ? 'responsible' : 'student',
        notes: responseData?.notes ?? null,
        authorization_date: new Date().toISOString(),
      });

    // Marcar notificação original como lida (preservar tipo/título/mensagem originais)
    await supabaseClient
      .from('notifications')
      .update({ read: true })
      .eq('document_id', request.paee_id)
      .eq('document_type', 'paee')
      .eq('user_id', userData.id)
      .eq('type', 'authorization_required');

    // Criar NOVA notificação informando que resposta foi enviada
    await supabaseClient
      .from('notifications')
      .insert({
        user_id: userData.id,
        type: 'authorization_pending_confirmation',
        title: 'Resposta Enviada - Aguardando Confirmação',
        message: `Sua resposta "${response}" foi registrada e está aguardando confirmação administrativa.`,
        document_type: 'paee',
        document_id: request.paee_id,
      });

    // Criar notificação para Admin/CLAI e Coordenador do PEI
    const { data: paeeData } = await supabaseClient
      .from('paees')
      .select('group_id')
      .eq('id', request.paee_id)
      .single();

    // Buscar Admins e CLAI do grupo
    const { data: admins } = await supabaseClient
      .from('user_profiles')
      .select('user_id, profiles!inner(group_id, name)')
      .eq('profiles.group_id', paeeData.group_id)
      .in('profiles.name', ['Administradores', 'CLAI']);

    // Buscar coordenador do CURSO via vínculo do estudante
    const { data: paeeStudent } = await supabaseClient
      .from('paees')
      .select('student_id')
      .eq('id', request.paee_id)
      .single();

    const { data: courseData } = await supabaseClient
      .from('user_bonds')
      .select('course:courses!inner(id, coordenador_id)')
      .eq('user_id', paeeStudent?.student_id)
      .eq('active', true)
      .limit(1)
      .maybeSingle();

    // Notificar admins, CLAI e coordenador do curso
    const usersToNotify = new Set<string>();
    admins?.forEach(admin => usersToNotify.add(admin.user_id));
    if (courseData?.course?.coordenador_id) {
      usersToNotify.add(courseData.course.coordenador_id);
    }

    for (const userId of usersToNotify) {
      await supabaseClient
        .from('notifications')
        .insert({
          user_id: userId,
          type: 'authorization_response_pending',
          title: 'Resposta de Autorização Pendente',
          message: `O responsável respondeu "${response}". Clique para confirmar.`,
          document_type: 'paee',
          document_id: request.paee_id,
        });
    }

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
