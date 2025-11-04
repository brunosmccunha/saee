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

  // OTIMIZADO: Single JOIN query - JOINs diretos sem aninhamento profundo
  let query = supabase
    .from('peis')
    .select(`
      *,
      paee:paees(id, student_id),
      course:courses!peis_course_id_fkey(id, name)
    `)
    .order('created_at', { ascending: false });
  
  if (paeeId) {
    query = query.eq('paee_id', paeeId);
  }
  
  const { data, error } = await query;

  // DEBUG: Logar resultado
  console.log('📊 [usePEIs] Resultado:', {
    count: data?.length || 0,
    hasError: !!error,
    errorMessage: error?.message
  });
  
  if (error) throw error;

  // Enriquecer com dados do estudante se necessário
  if (data && data.length > 0) {
    const studentIds = data
      .map(pei => pei.paee?.student_id)
      .filter(Boolean);
    
    if (studentIds.length > 0) {
      const { data: students } = await supabase
        .from('users')
        .select('id, name, identifier')
        .in('id', studentIds);
      
      const studentsMap = new Map(students?.map(s => [s.id, s]) || []);
      
      return data.map(pei => ({
        ...pei,
        paee: pei.paee ? {
          ...pei.paee,
          student: studentsMap.get(pei.paee.student_id)
        } : undefined
      })) as PEI[];
    }
  }

  return (data || []) as PEI[];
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
