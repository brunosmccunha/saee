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

    // ✅ VALIDAÇÃO DE PERMISSÕES: Verificar se usuário pode confirmar
    const { data: permissionCheck } = await supabaseClient.rpc('get_user_permissions', {
      _user_email: user.email
    });

    const permissions = permissionCheck?.map((p: any) => p.permission) || [];
    const hasEditPaee = permissions.includes('edit_paee');

    // ✅ Verificar se é system admin usando a nova função unificada
    const { data: permissionsData } = await supabaseClient.rpc('get_all_user_permissions_data', {
      user_email: user.email
    });
    const isAdmin = permissionsData?.is_system_admin || permissionsData?.is_administracao_geral;

    if (!hasEditPaee && !isAdmin) {
      throw new Error('Insufficient permissions to confirm authorization');
    }

    // Buscar solicitação
    const { data: request } = await supabaseClient
      .from('paee_authorization_requests')
      .select('*, paee_id, response, response_data, responded_by')
      .eq('id', requestId)
      .eq('status', 'authorization_draft')
      .single();

    if (!request) throw new Error('Request not found or already confirmed');

    if (!userData || !(await canManagePaee(supabaseClient, userData.id, user.email!, request.paee_id))) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Buscar dados adicionais para declaração de recusa
    const { data: paeeFullData } = await supabaseClient
      .from('paees')
      .select(`
        group:groups(name),
        student:users!paees_student_id_fkey(name)
      `)
      .eq('id', request.paee_id)
      .single();

    const isAuthorized = request.response === 'authorized';
    const newRequestStatus = 'completed';
    const newPaeeStatus = isAuthorized ? 'authorized' : 'denied';
    const paeeStatusText = isAuthorized ? 'Autorizado' : 'Não autorizado';

    // Buscar dados do autorizador para o histórico
    const { data: authorizerData } = await supabaseClient
      .from('users')
      .select('id, birth_date, responsible_id')
      .eq('id', request.responded_by)
      .single();

    const authorizerAge = calculateAge(authorizerData?.birth_date || '2000-01-01');

    // ✅ FASE 1: Registrar acesso a dados sensíveis (birth_date, responsible_id)
    await supabaseClient.from('audit_logs').insert({
      table_name: 'users',
      action: 'VIEW_USER_SENSITIVE_DATA',
      record_id: request.responded_by,
      user_id: userData.id,
      user_email: user.email,
      new_data: {
        context: 'confirm_authorization_response',
        fields_accessed: ['birth_date', 'responsible_id'],
        authorizer_age: authorizerAge
      }
    }).then(({ error: auditError }) => {
      if (auditError) console.error('⚠️ Erro ao registrar audit log:', auditError);
    });

    // ✅ LOCK OTIMISTA: Atualizar solicitação COM verificação de status
    const { data: updatedRequest, error: updateError } = await supabaseClient
      .from('paee_authorization_requests')
      .update({
        status: newRequestStatus,
        confirmed_by: userData.id,
        confirmed_at: new Date().toISOString(),
      })
      .eq('id', requestId)
      .eq('status', 'authorization_draft') // ⚠️ LOCK: Garante que não foi confirmada por outro usuário
      .select()
      .single();

    if (updateError || !updatedRequest) {
      throw new Error('Request was already confirmed by another user');
    }

    // Preparar dados de atualização do PAEE
    const updateData: any = {
      authorization_status: newPaeeStatus,
      status: paeeStatusText,
      last_authorization_change: new Date().toISOString(),
      requires_reauthorization: false,
    };

    // Se AUTORIZADO, limpar refusal_declaration_data
    if (isAuthorized) {
      updateData.refusal_declaration_data = null;
    } else {
      // Se negado, adicionar dados da declaração de recusa
      updateData.refusal_declaration_data = {
        nome_autorizador: request.response_data.nome_autorizador,
        cpf_autorizador: request.response_data.cpf_autorizador,
        grupo_cidade: paeeFullData?.group?.name || 'Não informado',
        data_recusa: new Date().toISOString().split('T')[0],
        assinatura: request.response_data.assinatura
      };
    }

    // Atualizar PAEE
    await supabaseClient
      .from('paees')
      .update(updateData)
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

    // Se autorizado, marcar módulo 6 como completo com dados completos
    if (isAuthorized) {
      await supabaseClient
        .from('paee_modules')
        .upsert({
          paee_id: request.paee_id,
          module_number: 6,
          module_data: {
            nome_autorizador: request.response_data.nome_autorizador,
            cpf_autorizador: request.response_data.cpf_autorizador,
            assinatura: request.response_data.assinatura,
            observacoes: request.response_data.observacoes || '',
            data_autorizacao: new Date().toISOString(),
          },
          completed: true,
        }, {
          onConflict: 'paee_id,module_number'
        });
    }

    // Notificar admins, CLAI e coordenador sobre confirmação administrativa
    const { data: paeeData } = await supabaseClient
      .from('paees')
      .select('group_id, student_id')
      .eq('id', request.paee_id)
      .single();

    if (paeeData) {
      // Buscar admins e CLAI do grupo
      const { data: admins } = await supabaseClient
        .from('user_profiles')
        .select('user_id, profiles!inner(group_id, name)')
        .eq('profiles.group_id', paeeData.group_id)
        .in('profiles.name', ['Administradores', 'CLAI']);

      // Buscar coordenador do curso do estudante
      const { data: courseData } = await supabaseClient
        .from('user_bonds')
        .select('course:courses!inner(id, coordenador_id)')
        .eq('user_id', paeeData.student_id)
        .eq('type', 'Estudante')
        .eq('active', true)
        .limit(1)
        .maybeSingle();

      // Compilar lista de usuários a notificar
      const usersToNotify = new Set<string>();
      admins?.forEach(admin => usersToNotify.add(admin.user_id));
      if (courseData?.course?.coordenador_id) {
        usersToNotify.add(courseData.course.coordenador_id);
      }

      // Criar notificações para todos
      const isAuthorized = request.response === 'authorized';
      for (const userId of usersToNotify) {
        await supabaseClient
          .from('notifications')
          .insert({
            user_id: userId,
            type: isAuthorized ? 'authorization_admin_confirmed' : 'authorization_admin_denied',
            title: isAuthorized ? 'Autorização Confirmada' : 'Autorização Negada',
            message: isAuthorized 
              ? `A autorização foi confirmada por ${user.email}. Os PEIs foram criados automaticamente.`
              : `A negação de autorização foi confirmada por ${user.email}. O PAEE foi encerrado.`,
            document_type: 'paee',
            document_id: request.paee_id,
          });
      }
    }

    // Notificar estudante/responsável sobre a confirmação (usar isAuthorized baseado na resposta real)
    const finalStatus = isAuthorized ? 'authorized' : 'denied';
    const { data: studentData } = await supabaseClient
      .from('paees')
      .select('student_id')
      .eq('id', request.paee_id)
      .single();

    const { data: studentInfo } = await supabaseClient
      .from('users')
      .select('responsible_id, birth_date')
      .eq('id', studentData.student_id)
      .single();

    const notifyUserId = calculateAge(studentInfo.birth_date) < 18 
      ? studentInfo.responsible_id 
      : studentData.student_id;

    if (notifyUserId) {
      await supabaseClient
        .from('notifications')
        .insert({
          user_id: notifyUserId,
          type: finalStatus === 'authorized' ? 'authorization_confirmed' : 'authorization_denied',
          title: finalStatus === 'authorized' ? 'Autorização Confirmada' : 'Autorização Não Confirmada',
          message: finalStatus === 'authorized' 
            ? 'Sua autorização foi confirmada pelo administrador. O PAEE está autorizado e os PEIs serão criados.'
            : 'Sua recusa de autorização foi confirmada. O PAEE foi encerrado e nenhum PEI será criado.',
          document_type: 'paee',
          document_id: request.paee_id
        });
    }

    // APENAS notificar sobre PEIs se a autorização foi APROVADA
    if (finalStatus === 'authorized') {
      // Notificar coordenador e docentes sobre mudança de status
      const { data: peiData } = await supabaseClient
        .from('peis')
        .select('coordinator_id, id')
        .eq('paee_id', request.paee_id)
        .maybeSingle();

      if (peiData) {
        // Notificar coordenador
        if (peiData.coordinator_id) {
          await supabaseClient
            .from('notifications')
            .insert({
              user_id: peiData.coordinator_id,
              type: 'pei_authorized',
              title: 'PEI Autorizado',
              message: 'O PEI foi autorizado. Você pode continuar com o preenchimento dos módulos.',
              document_type: 'pei',
              document_id: peiData.id
            });
        }

        // Notificar docentes das disciplinas
        const { data: disciplines } = await supabaseClient
          .from('pei_disciplines')
          .select('discipline_id')
          .eq('pei_id', peiData.id);

        if (disciplines && disciplines.length > 0) {
          const disciplineIds = disciplines.map(d => d.discipline_id);
          const { data: teachers } = await supabaseClient
            .from('user_disciplines')
            .select('user_id')
            .in('discipline_id', disciplineIds)
            .eq('active', true);

          const teacherIds = new Set<string>();
          teachers?.forEach(t => teacherIds.add(t.user_id));

          for (const teacherId of teacherIds) {
            await supabaseClient
              .from('notifications')
              .insert({
                user_id: teacherId,
                type: 'pei_authorized',
                title: 'PEI Autorizado',
                message: 'O PEI foi autorizado. Você pode acessar e editar os PEAs.',
                document_type: 'pei',
                document_id: peiData.id
              });
          }
        }
      }
    }

    return new Response(
      JSON.stringify({ success: true, status: finalStatus }),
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
