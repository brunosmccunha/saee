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
  console.log('🔍 [DEBUG] Iniciando fetchPAEEsData...');
  
  // Verificar usuário autenticado
  const { data: { user } } = await supabase.auth.getUser();
  console.log('👤 [DEBUG] Usuário autenticado:', user?.email);
  
  // Query simplificada SEM JOINs complexos para testar
  console.log('🔎 [DEBUG] Testando query SIMPLES (sem JOINs)...');
  const { data: simpleData, error: simpleError } = await supabase
    .from('paees')
    .select('id, group_id, student_id, status, created_at, updated_at, created_by')
    .order('created_at', { ascending: false });
  
  console.log('✅ [DEBUG] Query SIMPLES retornou:', {
    count: simpleData?.length || 0,
    data: simpleData,
    error: simpleError
  });
  
  // Query completa com JOINs
  console.log('🔎 [DEBUG] Executando query COMPLETA (com JOINs)...');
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

  console.log('✅ [DEBUG] Query COMPLETA retornou:', {
    count: data?.length || 0,
    data: data,
    error: error,
    errorDetails: error ? {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code
    } : null
  });

  if (error) {
    console.error('❌ [DEBUG] ERRO na query completa:', error);
    throw error;
  }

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
    staleTime: 5 * 60 * 1000, // 5 minutos
    gcTime: 30 * 60 * 1000, // 30 minutos
    refetchOnWindowFocus: false,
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
