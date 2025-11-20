import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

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
  console.log('[usePAEEs] 🔍 Buscando PAEEs via RPC get_paees_with_relations...');
  
  const { data, error } = await supabase.rpc('get_paees_with_relations');

  if (error) {
    console.error('[usePAEEs] ❌ Erro ao buscar PAEEs via RPC:', error);
    throw error;
  }

  if (!data || data.length === 0) {
    console.log('[usePAEEs] ℹ️ Nenhum PAEE retornado pelo RPC');
    return [];
  }

  // A saída do RPC retorna:
  // paee_id, paee_group_id, paee_student_id, paee_status, paee_created_at, paee_updated_at,
  // student_name, student_identifier, student_email
  const enrichedData: PAEE[] = data.map((row: any) => ({
    id: row.paee_id,
    group_id: row.paee_group_id,
    student_id: row.paee_student_id,
    status: row.paee_status,
    created_at: row.paee_created_at,
    updated_at: row.paee_updated_at,
    created_by: null, // RPC não retorna este campo ainda
    student: {
      id: row.paee_student_id,
      name: row.student_name || '-',
      identifier: row.student_identifier || '-',
    },
  }));

  console.log('[usePAEEs] ✅ PAEEs retornados pelo RPC:', enrichedData.length);
  return enrichedData;
};

export const usePAEEs = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: paees = [], isLoading: loading } = useQuery({
    queryKey: ['paees'],
    queryFn: fetchPAEEsData,
    staleTime: 0, // Sempre buscar dados frescos
    gcTime: 5 * 60 * 1000, // Manter em cache por 5 minutos
    refetchOnWindowFocus: true, // Atualizar ao voltar para a aba
    refetchOnMount: true, // Atualizar ao abrir a página
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      console.log('[Delete PAEE] Chamando função RPC para exclusão com force_delete_peis:', id);
      
      // Forçar exclusão de PEIs vinculados (true)
      const { data, error } = await supabase
        .rpc('delete_paee', { 
          paee_id_param: id,
          force_delete_peis: true
        });
      
      if (error) {
        console.error('[Delete PAEE] Erro ao chamar RPC:', error);
        throw error;
      }
      
      const result = data as { success: boolean; message?: string; error?: string };
      
      if (!result.success) {
        console.error('[Delete PAEE] Função retornou erro:', result.error);
        throw new Error(result.error);
      }
      
      console.log('[Delete PAEE] ✅', result.message);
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
