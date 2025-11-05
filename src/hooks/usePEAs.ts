import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { PEA } from '@/types/peaTypes';

const fetchPEAsData = async (): Promise<PEA[]> => {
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
          paee:paees(student_id)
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
      
      const enrichedData = data.map(pea => {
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
