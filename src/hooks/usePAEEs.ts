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
  // DEBUG: Verificar sessão do Supabase
  const { data: { session } } = await supabase.auth.getSession();
  console.log('🔐 [usePAEEs] Sessão:', {
    email: session?.user?.email,
    hasSession: !!session,
    jwt: session?.access_token ? 'presente' : 'ausente'
  });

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

  // DEBUG: Logar resultado
  console.log('📊 [usePAEEs] Resultado:', {
    paeesCount: paeesData?.length || 0,
    bondsCount: Object.keys(bondsMap).length,
    hasError: !!error
  });

  // Enriquecer PAEEs com identifier
  const enrichedData = (paeesData || []).map(paee => {
    const identifier = bondsMap[paee.student_id] || '-';
    console.log('🔍 [usePAEEs] Enriquecendo PAEE:', {
      paeeId: paee.id,
      studentId: paee.student_id,
      studentName: (paee.student as any)?.name,
      identifier: identifier,
      hasBond: !!bondsMap[paee.student_id]
    });
    
    return {
      ...paee,
      student: {
        id: paee.student_id,
        name: (paee.student as any)?.name || '-',
        identifier: identifier
      }
    };
  });

  console.log('✅ [usePAEEs] Dados finais:', enrichedData);
  return enrichedData;
};

export const usePAEEs = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: paees = [], isLoading: loading } = useQuery({
    queryKey: ['paees'],
    queryFn: fetchPAEEsData,
    staleTime: 0, // SEM CACHE - forçar refetch sempre
    gcTime: 0, // SEM CACHE - limpar imediatamente
    refetchOnWindowFocus: true, // REFETCH ao focar janela
    refetchOnMount: true, // REFETCH ao montar componente
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('paees')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['paees'] });
      toast({
        title: 'Sucesso',
        description: 'PAEE excluído com sucesso.',
      });
    },
    onError: (error) => {
      console.error('Erro ao excluir PAEE:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível excluir o PAEE.',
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
