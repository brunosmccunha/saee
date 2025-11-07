import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from './use-toast';
import { useQueryClient } from '@tanstack/react-query';

export const useStudentAuthorization = (studentId?: string) => {
  const [pendingAuthorizations, setPendingAuthorizations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  // FASE 7: Adicionar queryClient
  const queryClient = useQueryClient();

  useEffect(() => {
    if (studentId) {
      fetchPendingAuthorizations();
    }
  }, [studentId]);

  const fetchPendingAuthorizations = async () => {
    if (!studentId) return;

    setLoading(true);
    try {
      // Buscar informações do usuário atual
      const { data: { user } } = await supabase.auth.getUser();
      if (!user?.email) {
        setLoading(false);
        return;
      }

      const { data: currentUser, error: userError } = await supabase
        .from('users')
        .select('id, type')
        .eq('email', user.email)
        .single();

      if (userError || !currentUser) {
        console.error('Erro ao buscar usuário:', userError);
        setLoading(false);
        return;
      }

      let query = supabase
        .from('paees')
        .select(`
          id,
          status,
          authorization_status,
          requires_reauthorization,
          student:users!paees_student_id_fkey(name, birth_date),
          group:groups(name)
        `);

      // Se for Responsável, buscar PAEEs de todos os menores vinculados
      if (currentUser.type === 'Responsável') {
        const { data: minors, error: minorsError } = await supabase
          .from('users')
          .select('id')
          .eq('responsible_id', currentUser.id);

        if (minorsError) {
          console.error('Erro ao buscar menores:', minorsError);
          setLoading(false);
          return;
        }

        const minorIds = minors?.map(m => m.id) || [];
        if (minorIds.length === 0) {
          setPendingAuthorizations([]);
          setLoading(false);
          return;
        }

        query = query.in('student_id', minorIds);
      } else {
        // Se for Estudante, buscar apenas seus próprios PAEEs
        query = query.eq('student_id', studentId);
      }

      const { data, error } = await query.in('authorization_status', ['pending', 'reauth_required']);

      if (error) throw error;
      setPendingAuthorizations(data || []);
    } catch (error: any) {
      console.error('Erro ao buscar autorizações pendentes:', error);
    } finally {
      setLoading(false);
    }
  };

  const authorizeAccess = async (paeeId: string, authorized: boolean, notes?: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const { data: userData } = await supabase
        .from('users')
        .select('id, birth_date')
        .eq('email', user.email)
        .single();

      if (!userData) throw new Error('Usuário não encontrado');

      const age = userData.birth_date 
        ? new Date().getFullYear() - new Date(userData.birth_date).getFullYear()
        : 18;

      // Registrar no histórico
      const { error: historyError } = await supabase
        .from('paee_authorization_history')
        .insert({
          paee_id: paeeId,
          authorized_by: userData.id,
          authorized,
          authorizer_type: age >= 18 ? 'student' : 'guardian',
          authorizer_age_at_time: age,
          authorizer_was_minor: age < 18,
          notes: notes || null
        });

      if (historyError) throw historyError;

      // Atualizar status do PAEE
      const { error: updateError } = await supabase
        .from('paees')
        .update({
          authorization_status: authorized ? 'authorized' : 'denied',
          requires_reauthorization: false,
          last_authorization_change: new Date().toISOString()
        })
        .eq('id', paeeId);

      if (updateError) throw updateError;

      toast({
        title: authorized ? 'Autorização concedida' : 'Autorização negada',
        description: `Sua decisão foi registrada com sucesso.`
      });

      // FASE 7: Invalidar queries para atualizar UI
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['paees'] });
      
      fetchPendingAuthorizations();
      return true;
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao processar autorização',
        description: error.message
      });
      return false;
    }
  };

  return {
    pendingAuthorizations,
    loading,
    authorizeAccess,
    refresh: fetchPendingAuthorizations
  };
};
