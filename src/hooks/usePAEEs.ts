import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { deleteAuthorizationNotifications } from '@/utils/notificationCleanup';

export interface PAEE {
  id: string;
  group_id: string;
  student_id: string;
  status: string;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  student?: {
    id: string;
    name: string;
    identifier: string;
  };
}

const fetchPAEEsData = async (): Promise<PAEE[]> => {
  // CORREÇÃO: 2 queries simples ao invés de JOIN aninhado complexo
  // Query 1: PAEEs com student básico (SEM bonds para evitar timeout)
  const { data: paeesData, error } = await supabase
    .from('paees')
    .select(`
      id,
      group_id,
      student_id,
      status,
      created_at,
      updated_at,
      created_by,
      student:users!paees_student_id_fkey(id, name)
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;

  // Query 2: Bonds dos estudantes (separado e rápido)
  const studentIds = paeesData?.map(p => p.student_id).filter(Boolean) || [];
  let bondsMap: Record<string, string> = {};

  if (studentIds.length > 0) {
    const { data: bondsData } = await supabase
      .from('user_bonds')
      .select('user_id, identifier')
      .in('user_id', studentIds)
      .eq('type', 'Estudante')
      .eq('active', true);
    
    bondsData?.forEach(bond => {
      bondsMap[bond.user_id] = bond.identifier;
    });
  }

  // FASE 3: Filtrar PAEEs para responsáveis (só ver estudantes vinculados)
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    const { data: currentUser } = await supabase
      .from('users')
      .select('id, type, responsible_id')
      .eq('email', user.email)
      .single();

    if (currentUser?.type === 'Responsável') {
      // Buscar IDs dos estudantes que este responsável é responsável
      const { data: minors } = await supabase
        .from('users')
        .select('id')
        .eq('responsible_id', currentUser.id);
      
      const minorIds = minors?.map(m => m.id) || [];
      
      // Filtrar apenas PAEEs desses estudantes
      const filteredData = (paeesData || []).filter(paee => 
        minorIds.includes(paee.student_id)
      );

      return filteredData.map(paee => ({
        ...paee,
        student: {
          id: paee.student_id,
          name: (paee.student as any)?.name || '-',
          identifier: bondsMap[paee.student_id] || '-'
        }
      }));
    }
  }

  // Enriquecer PAEEs com identifier
  const enrichedData = (paeesData || []).map(paee => ({
    ...paee,
    student: {
      id: paee.student_id,
      name: (paee.student as any)?.name || '-',
      identifier: bondsMap[paee.student_id] || '-'
    }
  }));

  return enrichedData;
};

export const usePAEEs = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: paees = [], isLoading: loading } = useQuery({
    queryKey: ['paees'],
    queryFn: fetchPAEEsData,
    staleTime: 5 * 60 * 1000, // Cache por 5 minutos
    gcTime: 30 * 60 * 1000, // Manter em cache por 30 minutos
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      console.log('[Delete PAEE] Iniciando exclusão do PAEE:', id);
      
      // ✅ ETAPA 1: Verificar se há PEIs vinculados (BLOQUEIO CRÍTICO)
      console.log('[Delete PAEE] Verificando PEIs vinculados...');
      const { data: peis, error: peisError } = await supabase
        .from('peis')
        .select('id')
        .eq('paee_id', id);
      
      if (peisError) throw peisError;
      
      if (peis && peis.length > 0) {
        throw new Error(
          `Não é possível excluir este PAEE pois existem ${peis.length} PEI(s) vinculado(s). ` +
          `Exclua os PEIs primeiro ou entre em contato com o suporte.`
        );
      }
      
      // ✅ ETAPA 2: Deletar notificações
      console.log('[Delete PAEE] Limpando notificações...');
      await deleteAuthorizationNotifications(id);
      
      // ✅ ETAPA 3: Deletar módulos PAEE
      console.log('[Delete PAEE] Deletando módulos PAEE...');
      const { error: modulesError } = await supabase
        .from('paee_modules')
        .delete()
        .eq('paee_id', id);
      
      if (modulesError) {
        console.error('[Delete PAEE] Erro ao deletar módulos:', modulesError);
        throw new Error(`Erro ao deletar módulos: ${modulesError.message}`);
      }
      
      // ✅ ETAPA 4: Deletar histórico de autorização
      console.log('[Delete PAEE] Deletando histórico de autorização...');
      const { error: historyError } = await supabase
        .from('paee_authorization_history')
        .delete()
        .eq('paee_id', id);
      
      if (historyError) {
        console.error('[Delete PAEE] Erro ao deletar histórico:', historyError);
        throw new Error(`Erro ao deletar histórico: ${historyError.message}`);
      }
      
      // ✅ ETAPA 5: Deletar o PAEE
      console.log('[Delete PAEE] Deletando PAEE do banco...');
      const { error } = await supabase
        .from('paees')
        .delete()
        .match({ id: id });

      if (error) {
        console.error('[Delete PAEE] Erro ao deletar PAEE:', error);
        throw error;
      }
      
      console.log('[Delete PAEE] ✅ PAEE e todas as dependências deletados com sucesso');
    },
    onSuccess: () => {
      // FASE 3: Invalidar TODAS as queries relacionadas
      queryClient.invalidateQueries({ queryKey: ['paees'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['pending-authorizations'] });
      queryClient.invalidateQueries({ queryKey: ['deadline-alerts'] });
      
      console.log('[Delete PAEE] ✅ Queries invalidadas');
      
      toast({
        title: 'Sucesso',
        description: 'PAEE e notificações relacionadas excluídos com sucesso.',
      });
    },
    onError: (error: any) => {
      console.error('[Delete PAEE] ❌ Erro ao excluir PAEE:', error);
      toast({
        title: 'Erro ao excluir PAEE',
        description: error.message || 'Não foi possível excluir o PAEE.',
        variant: 'destructive',
      });
    }
  });

  const fetchPAEEs = () => {
    queryClient.invalidateQueries({ queryKey: ['paees'] });
  };


  return {
    paees,
    loading,
    fetchPAEEs,
    deletePAEE: (id: string) => deleteMutation.mutateAsync(id),
  };
};
