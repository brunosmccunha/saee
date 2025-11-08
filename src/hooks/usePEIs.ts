import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { PEI } from '@/types/peiTypes';

const fetchPEIsData = async (paeeId?: string): Promise<PEI[]> => {
  // Buscar tipo de usuário
  const { data: { user } } = await supabase.auth.getUser();
  let studentFilter: string[] | null = null;
  
  if (user) {
    const { data: currentUser } = await supabase
      .from('users')
      .select('id, type')
      .eq('email', user.email)
      .single();

    // Se for responsável, buscar apenas PEIs de seus dependentes
    if (currentUser?.type === 'Responsável') {
      const { data: minors } = await supabase
        .from('users')
        .select('id')
        .eq('responsible_id', currentUser.id);
      
      studentFilter = minors?.map(m => m.id) || [];
      
      if (studentFilter.length === 0) {
        return [];
      }
    }
  }

  const { data, error } = await supabase
    .rpc('get_peis_with_relations', { p_paee_id: paeeId || null });
  
  if (error) throw error;
  if (!data) return [];

  // Filtrar por responsável se necessário
  let filteredData = data;
  if (studentFilter) {
    filteredData = data.filter(row => studentFilter!.includes(row.student_id));
  }

  // Mapear resultado da função para estrutura PEI
  return filteredData.map(row => ({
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
};

export const usePEIs = (paeeId?: string) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: peis = [], isLoading: loading } = useQuery({
    queryKey: ['peis', paeeId],
    queryFn: () => fetchPEIsData(paeeId),
    staleTime: 2 * 60 * 1000, // Cache por 2 minutos
    gcTime: 10 * 60 * 1000, // Mantém na memória por 10 minutos
    refetchOnWindowFocus: false,
    refetchOnMount: false,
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
      const message = error.message?.includes('policy') || error.message?.includes('row-level security')
        ? 'Você não tem permissão para criar PEI neste curso. Apenas coordenadores, membros da CLAI ou administradores do grupo podem criar PEIs.'
        : error.message || 'Erro desconhecido ao criar PEI';
      
      toast({
        variant: "destructive",
        title: "Erro ao criar PEI",
        description: message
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
