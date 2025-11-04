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

      // DEBUG: Verificar sessão
      const { data: { session } } = await supabase.auth.getSession();
      console.log('🔐 [usePEAs] Sessão:', {
        email: session?.user?.email,
        hasSession: !!session
      });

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

      // DEBUG: Logar resultado
      console.log('📊 [usePEAs] Resultado:', {
        count: data?.length || 0,
        hasError: !!error,
        errorMessage: error?.message
      });
      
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

          setPeas(enrichedData as any);
        } else {
          setPeas(data as any);
        }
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
