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
    const { paeeId } = await req.json();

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


    if (!paeeId || !userData || !(await canManagePaee(supabaseClient, userData.id, user.email!, paeeId))) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Verificar se já existe solicitação ativa
    const { data: existingRequest } = await supabaseClient
      .from('paee_authorization_requests')
      .select('id, status')
      .eq('paee_id', paeeId)
      .in('status', ['pending_authorization', 'authorization_draft'])
      .maybeSingle();

    if (existingRequest) {
      console.log('⚠️ Já existe solicitação ativa:', existingRequest.id);
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Solicitação já existe',
          existingRequestId: existingRequest.id 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('✅ Nenhuma solicitação ativa encontrada, criando nova...');

    // Cancelar solicitações antigas antes de criar nova
    await supabaseClient
      .from('paee_authorization_requests')
      .update({ status: 'cancelled_by_admin' })
      .eq('paee_id', paeeId)
      .neq('status', 'concluded');

    // Criar nova solicitação
    const { data: newRequest, error: insertError } = await supabaseClient
      .from('paee_authorization_requests')
      .insert({
        paee_id: paeeId,
        requested_by: userData.id,
        status: 'pending_authorization',
      })
      .select()
      .single();

    if (insertError) throw insertError;
    console.log('✅ Nova solicitação criada:', newRequest.id);

    // Atualizar PAEE
    await supabaseClient
      .from('paees')
      .update({
        authorization_status: 'pending_authorization',
        requires_reauthorization: false,
      })
      .eq('id', paeeId);

    // Buscar responsável para notificar
    const { data: paeeData } = await supabaseClient
      .from('paees')
      .select('student:users!paees_student_id_fkey(id, responsible_id, birth_date)')
      .eq('id', paeeId)
      .single();

    const student = paeeData?.student as any;
    const age = student?.birth_date ? calculateAge(student.birth_date) : 18;
    const isMinor = age < 18;
    const responsibleId = isMinor ? student?.responsible_id : student?.id;

    // Não notificar se o responsável é o próprio solicitante (adulto autorizando a si mesmo)
    const shouldNotify = responsibleId && responsibleId !== userData.id;

    if (shouldNotify) {
      // Verificar se já existe notificação não lida
      const { data: existingNotification } = await supabaseClient
        .from('notifications')
        .select('id')
        .eq('user_id', responsibleId)
        .eq('document_id', paeeId)
        .eq('type', 'authorization_required')
        .eq('read', false)
        .maybeSingle();

      if (!existingNotification) {
        await supabaseClient
          .from('notifications')
          .insert({
            user_id: responsibleId,
            type: 'authorization_required',
            title: 'Reautorização de PAEE Necessária',
            message: 'Você precisa reautorizar o acesso ao PAEE',
            document_type: 'paee',
            document_id: paeeId,
          });
        console.log('✅ Notificação enviada para:', responsibleId);
      } else {
        console.log('ℹ️ Notificação já existe (não lida)');
      }
    } else {
      console.log('ℹ️ Notificação não enviada (responsável = solicitante ou não definido)');
    }

    // ✅ FASE 1: Registrar reenvio de autorização
    await supabaseClient.from('audit_logs').insert({
      table_name: 'paee_authorization_requests',
      action: 'REFORWARD_AUTHORIZATION',
      record_id: paeeId,
      user_id: userData.id,
      user_email: user.email,
      new_data: {
        responsible_id: responsibleId,
        student_age: age,
        timestamp: new Date().toISOString()
      }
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
