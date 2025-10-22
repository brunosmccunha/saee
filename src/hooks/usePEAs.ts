import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { PEA } from '@/types/peaTypes';

export const usePEAs = () => {
  const [peas, setPeas] = useState<PEA[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  
  const fetchPEAs = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('peas')
        .select(`
          *,
          pei_discipline:pei_disciplines(
            id,
            discipline:disciplines(id, name, code),
            pei:peis(
              id,
              paee:paees(
                student_id,
                student:users!paees_student_id_fkey(id, name)
              ),
              course_semester:course_semesters(
                semester,
                course_year:course_years(
                  year,
                  course:courses(name)
                )
              )
            )
          ),
          teacher:users!peas_teacher_id_fkey(id, name, email)
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;

      // Buscar vínculos de estudante para obter identifier correto
      if (data && data.length > 0) {
        const studentIds = data
          .map(pea => pea.pei_discipline?.pei?.paee?.student_id)
          .filter(Boolean);
        
        const { data: bonds } = await supabase
          .from('user_bonds')
          .select('user_id, identifier')
          .in('user_id', studentIds)
          .eq('type', 'Estudante')
          .eq('active', true);

        const bondsMap = new Map(bonds?.map(b => [b.user_id, b.identifier]) || []);
        const enrichedData = data.map(pea => {
          if (pea.pei_discipline?.pei?.paee) {
            return {
              ...pea,
              pei_discipline: {
                ...pea.pei_discipline,
                pei: {
                  ...pea.pei_discipline.pei,
                  paee: {
                    ...pea.pei_discipline.pei.paee,
                    student: {
                      ...(pea.pei_discipline.pei.paee.student as any),
                      identifier: bondsMap.get(pea.pei_discipline.pei.paee.student_id) || '-'
                    }
                  }
                }
              }
            };
          }
          return pea;
        });

        setPeas(enrichedData);
      } else {
        setPeas([]);
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar PEAs",
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);
  
  useEffect(() => {
    fetchPEAs();
  }, [fetchPEAs]);
  
  return {
    peas,
    loading,
    fetchPEAs
  };
};
