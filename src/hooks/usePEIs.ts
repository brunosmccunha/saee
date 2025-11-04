import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { PEI } from '@/types/peiTypes';

const fetchPEIsData = async (paeeId?: string): Promise<PEI[]> => {
  // DEBUG: Verificar sessão do Supabase
  const { data: { session } } = await supabase.auth.getSession();
  console.log('🔐 [usePEIs] Sessão:', {
    email: session?.user?.email,
    hasSession: !!session,
    paeeId
  });

  // OTIMIZADO: 1 query usando função RPC otimizada
  const { data, error } = await supabase
    .rpc('get_peis_with_relations', { p_paee_id: paeeId || null });

  // DEBUG: Logar resultado
  console.log('📊 [usePEIs] Resultado RPC:', {
    count: data?.length || 0,
    hasError: !!error,
    errorMessage: error?.message,
    sample: data?.[0]
  });
  
  if (error) throw error;
  if (!data) return [];

  // Mapear resultado da função para estrutura PEI
  return data.map(row => ({
    id: row.pei_id,
    paee_id: row.paee_id,
    course_id: row.course_id,
    course_period_id: row.course_period_id,
    school_year: row.school_year,
    school_semester: row.school_semester,
    turno: row.turno,
    coordinator_id: row.coordinator_id,
    status: row.status,
    created_at: row.created_at,
    updated_at: row.updated_at,
    created_by: row.created_by,
    bond_id: row.bond_id,
    course: row.course_name ? {
      id: row.course_id,
      name: row.course_name
    } : undefined,
    paee: row.student_id ? {
      id: row.paee_id,
      student_id: row.student_id,
      student: {
        id: row.student_id,
        name: row.student_name,
        identifier: row.student_identifier
      }
    } : undefined,
    disciplines: Array.isArray(row.disciplines) ? row.disciplines : []
  })) as PEI[];
  
  // DEBUG: Verificar se disciplines está populado
  console.log('🔍 [usePEIs] Disciplines por PEI:', data.map(row => ({
    pei_id: row.pei_id,
    disciplines_count: Array.isArray(row.disciplines) ? row.disciplines.length : 0,
    has_peas: Array.isArray(row.disciplines) && row.disciplines.some((d: any) => d.pea) || false
  })));
};

export const usePEIs = (paeeId?: string) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: peis = [], isLoading: loading } = useQuery({
    queryKey: ['peis', paeeId],
    queryFn: () => fetchPEIsData(paeeId),
    staleTime: 0, // SEM CACHE
    gcTime: 0, // SEM CACHE
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  const createMutation = useMutation({
    mutationFn: async (peiData: {
      paee_id: string;
      course_id: string;
      school_year: number;
      school_semester: string;
      turno?: string;
    }) => {
      const { data: userData } = await supabase.auth.getUser();
      const { data: userRecord } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user?.email)
        .single();

      const { data, error } = await supabase
        .from('peis')
        .insert({
          ...peiData,
          coordinator_id: userRecord?.id,
          created_by: userRecord?.id,
          status: 'Em elaboração'
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['peis'] });
      toast({
        title: "PEI criado com sucesso",
        description: "Agora você pode preencher os módulos do PEI."
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Erro ao criar PEI",
        description: error.message
      });
    }
  });
  
  const deleteMutation = useMutation({
    mutationFn: async (peiId: string) => {
      const { error } = await supabase
        .from('peis')
        .delete()
        .eq('id', peiId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['peis'] });
      toast({
        title: "PEI deletado com sucesso"
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Erro ao deletar PEI",
        description: error.message
      });
    }
  });
  
  const fetchPEIs = () => {
    queryClient.invalidateQueries({ queryKey: ['peis', paeeId] });
  };
  
  return {
    peis,
    loading,
    fetchPEIs,
    createPEI: (data: any) => createMutation.mutateAsync(data),
    deletePEI: (id: string) => deleteMutation.mutateAsync(id)
  };
};
