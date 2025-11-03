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

  // OTIMIZADO: Single JOIN query ao invés de N+1 (busca PAEEs + vínculos em uma única query)
  const { data, error } = await supabase
    .from('paees')
    .select(`
      id,
      group_id,
      student_id,
      status,
      created_at,
      updated_at,
      created_by,
      student:users!paees_student_id_fkey(
        id, 
        name,
        bonds:user_bonds!user_bonds_user_id_fkey(identifier, active, type)
      )
    `)
    .order('created_at', { ascending: false });

  // DEBUG: Logar resultado
  console.log('📊 [usePAEEs] Resultado:', {
    count: data?.length || 0,
    hasError: !!error,
    errorMessage: error?.message,
    errorDetails: error?.details
  });

  if (error) throw error;

  // Enriquecer dados com identifier do vínculo ativo de estudante
  return (data || []).map(paee => {
    const activeBond = (paee.student as any)?.bonds?.find(
      (b: any) => b.type === 'Estudante' && b.active === true
    );
    
    return {
      ...paee,
      student: {
        ...(paee.student as any),
        identifier: activeBond?.identifier || '-',
        // Remover bonds do objeto final para não carregar dados extras
        bonds: undefined
      }
    };
  });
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
