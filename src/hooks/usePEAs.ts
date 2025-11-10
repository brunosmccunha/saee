import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { PEA } from '@/types/peaTypes';

const fetchPEAsData = async (): Promise<PEA[]> => {
  // Buscar tipo de usuário e filtrar
  const { data: { user } } = await supabase.auth.getUser();
  let studentFilter: string[] | null = null;
  
  if (user) {
    const { data: currentUser } = await supabase
      .from('users')
      .select('id, type')
      .eq('email', user.email)
      .single();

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
    .from('peas')
    .select(`
      *,
      pei_discipline:pei_disciplines(
        id,
        discipline:disciplines(id, name),
        pei:peis(
          id,
          school_year,
          school_semester,
          paee:paees(
            student_id,
            student:users!paees_student_id_fkey(id, name, identifier)
          )
        )
      ),
      teacher:users!peas_teacher_id_fkey(id, name, email)
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;

  // Buscar dados de estudantes e enriquecer
  if (data && data.length > 0) {
    const studentIds = data
      .map(pea => pea.pei_discipline?.pei?.paee?.student_id)
      .filter(Boolean) as string[];
    
    if (studentIds.length > 0) {
      const { data: students } = await supabase
        .from('users')
        .select('id, name, identifier')
        .in('id', studentIds);

      const studentsMap = new Map(students?.map(s => [s.id, s]) || []);
      
      let enrichedData = data.map(pea => {
        if (pea.pei_discipline?.pei?.paee?.student_id) {
          const student = studentsMap.get(pea.pei_discipline.pei.paee.student_id);
          return {
            ...pea,
            pei_discipline: {
              ...pea.pei_discipline,
              pei: {
                ...pea.pei_discipline.pei,
                paee: {
                  student_id: pea.pei_discipline.pei.paee.student_id,
                  student: student || { id: pea.pei_discipline.pei.paee.student_id, name: '-', identifier: '-' }
                }
              }
            }
          };
        }
        return pea;
      });

      // Filtrar por responsável se necessário
      if (studentFilter) {
        enrichedData = enrichedData.filter(pea => 
          studentFilter!.includes(pea.pei_discipline?.pei?.paee?.student_id)
        );
      }

      return enrichedData as any;
    }
  }
  
  return (data || []) as any;
};

export const usePEAs = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: peas = [], isLoading: loading, error } = useQuery({
    queryKey: ['peas'],
    queryFn: fetchPEAsData,
    staleTime: 5 * 60 * 1000, // Cache por 5 minutos
    gcTime: 30 * 60 * 1000, // Manter em cache por 30 minutos
    refetchOnWindowFocus: false,
  });

  if (error) {
    toast({
      variant: "destructive",
      title: "Erro ao carregar PEAs",
      description: (error as Error).message
    });
  }

  const fetchPEAs = () => {
    queryClient.invalidateQueries({ queryKey: ['peas'] });
  };

  return {
    peas,
    loading,
    fetchPEAs
  };
};
