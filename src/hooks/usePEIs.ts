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

  // Enriquecer com dados do estudante, disciplines e peas
  if (data && data.length > 0) {
    const peiIds = data.map(pei => pei.id);
    
    // 1. Buscar students
    const studentIds = data
      .map(pei => pei.paee?.student_id)
      .filter(Boolean);
    
    const { data: students } = await supabase
      .from('users')
      .select('id, name, identifier')
      .in('id', studentIds);
    
    const studentsMap = new Map(students?.map(s => [s.id, s]) || []);
    
    // 2. Buscar pei_disciplines SEM JOIN
    const { data: disciplinesData } = await supabase
      .from('pei_disciplines')
      .select('id, pei_id, discipline_id, needs_adaptation, justification')
      .in('pei_id', peiIds);

    // 2.1 Buscar disciplines separadamente
    const disciplineIds = disciplinesData?.map(d => d.discipline_id).filter(Boolean) || [];
    const { data: disciplinesInfo } = await supabase
      .from('disciplines')
      .select('id, name')
      .in('id', disciplineIds);

    const disciplinesMap = new Map(disciplinesInfo?.map(d => [d.id, d]) || []);

    // 3. Buscar peas
    const peiDisciplineIds = disciplinesData?.map(d => d.id) || [];
    const { data: peasData } = await supabase
      .from('peas')
      .select('id, pei_discipline_id, status, teacher_id')
      .in('pei_discipline_id', peiDisciplineIds);

    // 4. Montar estrutura enriquecida
    return data.map(pei => {
      const peiDisciplines = disciplinesData?.filter(d => d.pei_id === pei.id) || [];
      const disciplines = peiDisciplines.map(pd => ({
        ...pd,
        discipline: disciplinesMap.get(pd.discipline_id),
        pea: peasData?.find(p => p.pei_discipline_id === pd.id)
      }));
      
      return {
        ...pei,
        paee: pei.paee ? {
          ...pei.paee,
          student: studentsMap.get(pei.paee.student_id)
        } : undefined,
        disciplines
      };
    }) as PEI[];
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
