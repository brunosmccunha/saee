import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from './use-toast';
import type { User } from './useCurrentUserProfile';

export const useStudentAuthorization = (studentId?: string) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // FASE 2: Usar React Query ao invés de useState
  const { data: pendingAuthorizations = [], isLoading: loading } = useQuery({
    queryKey: ['pending-authorizations'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user?.email) {
        console.log('🔍 [useStudentAuthorization] Usuário não autenticado');
        return [];
      }

      console.log('🔍 [useStudentAuthorization] Buscando dados do usuário via RPC');

      // ✅ Usar RPC get_own_user_profile_complete em vez de buscar por email
      const result = await supabase.rpc('get_own_user_profile_complete' as any).maybeSingle();
      const currentUser = result.data as User | null;
      const profileError = result.error;

      if (profileError || !currentUser) {
        console.log('❌ [useStudentAuthorization] Erro ao buscar perfil:', profileError);
        return [];
      }

      console.log('✅ [useStudentAuthorization] Usuário atual:', {
        id: currentUser.id,
        type: currentUser.type,
        email: currentUser.email
      });

      // CRÍTICO: Apenas Responsáveis e Estudantes podem ter autorizações pendentes
      if (currentUser.type !== 'Responsável' && currentUser.type !== 'Estudante') {
        console.log('⚠️ [useStudentAuthorization] Usuário não é Responsável nem Estudante - retornando vazio');
        return [];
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

      if (currentUser.type === 'Responsável') {
        const { data: minors } = await supabase
          .from('users')
          .select('id')
          .eq('responsible_id', currentUser.id);

        const minorIds = minors?.map(m => m.id) || [];
        console.log('🔍 [useStudentAuthorization] IDs dos menores:', minorIds);
        
        if (minorIds.length === 0) {
          console.log('⚠️ [useStudentAuthorization] Responsável sem filhos cadastrados');
          return [];
        }
        query = query.in('student_id', minorIds);
      } else {
        // Se chegou aqui, é Estudante
        console.log('🔍 [useStudentAuthorization] Buscando PAEEs do estudante:', currentUser.id);
        query = query.eq('student_id', currentUser.id);
      }

      const { data, error } = await query.in('authorization_status', ['pending', 'reauth_required', 'pending_authorization', 'authorization_draft']);
      
      if (error) {
        console.error('❌ [useStudentAuthorization] Erro ao buscar:', error);
        return [];
      }
      
      console.log('✅ [useStudentAuthorization] PAEEs retornados:', {
        count: data?.length || 0,
        paees: data?.map(p => ({
          id: p.id,
          authorization_status: p.authorization_status,
          student_name: (p.student as any)?.name
        }))
      });
      return data || [];
    },
    enabled: true,
    staleTime: 10000, // ✅ PASSO 3A: Cache de 10s para evitar refetch excessivo
    gcTime: 2 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchInterval: 30000, // ✅ PASSO 3A: Reduzido de 5s para 30s
  });

  const authorizeAccess = async (paeeId: string, authorized: boolean, notes?: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      // ✅ Usar RPC get_own_user_profile_complete em vez de buscar por email
      const result = await supabase.rpc('get_own_user_profile_complete' as any).maybeSingle();
      const userData = result.data as User | null;
      const profileError = result.error;

      if (profileError || !userData) throw new Error('Usuário não encontrado');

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

      // FASE 4: Invalidar queries para atualizar UI
      queryClient.invalidateQueries({ queryKey: ['paees'] });
      queryClient.invalidateQueries({ queryKey: ['pending-authorizations'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      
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
    refresh: () => queryClient.invalidateQueries({ queryKey: ['pending-authorizations'] })
  };
};
