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

    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { 
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const { data: userData } = await supabaseClient
      .from('users')
      .select('id')
      .eq('email', user.email)
      .single();

    if (!userData) throw new Error('User not found');

    if (!paeeId || !userData || !(await canManagePaee(supabaseClient, userData.id, user.email!, paeeId))) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Criar solicitação
    const { error: requestError } = await supabaseClient
      .from('paee_authorization_requests')
      .insert({
        paee_id: paeeId,
        requested_by: userData.id,
        status: 'pending_authorization',
      });

    if (requestError) throw requestError;

    // Atualizar PAEE
    const { error: paeeError } = await supabaseClient
      .from('paees')
      .update({ authorization_status: 'pending_authorization' })
      .eq('id', paeeId);

    if (paeeError) throw paeeError;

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

    if (responsibleId) {
      await supabaseClient
        .from('notifications')
        .insert({
          user_id: responsibleId,
          type: 'authorization_required',
          title: 'Autorização para Criação de PEI Necessária',
          message: 'Você precisa autorizar a criação do Plano Educacional Individualizado (PEI)',
          document_type: 'paee',
          document_id: paeeId,
        });
    }

    // ✅ FASE 1: Registrar envio de solicitação de autorização
    await supabaseClient.from('audit_logs').insert({
      table_name: 'paee_authorization_requests',
      action: 'SEND_AUTHORIZATION_REQUEST',
      record_id: paeeId,
      user_id: userData.id,
      user_email: user.email,
      new_data: {
        responsible_id: responsibleId,
        student_age: age,
        is_minor: isMinor,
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
