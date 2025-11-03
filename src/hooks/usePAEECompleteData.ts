import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface PAEECompleteData {
  paee: any;
  peis: any[];
  allPEAs: any[];
  allRAIs: any[];
  loading: boolean;
}

export const usePAEECompleteData = (paeeId: string | undefined) => {
  const [data, setData] = useState<PAEECompleteData>({
    paee: null,
    peis: [],
    allPEAs: [],
    allRAIs: [],
    loading: true
  });
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      if (!paeeId) return;

      try {
        // CARREGAR DADOS PRINCIPAIS EM PARALELO (Fase 3 - Performance)
        const [paeeResult, paeeModulesResult, peisResult] = await Promise.all([
          // 1. Buscar PAEE com estudante
          supabase
            .from('paees')
            .select(`
              *,
              student:users!paees_student_id_fkey(id, name, identifier, email, birth_date)
            `)
            .eq('id', paeeId)
            .single(),
          
          // 2. Buscar módulos do PAEE em paralelo
          supabase
            .from('paee_modules')
            .select('*')
            .eq('paee_id', paeeId)
            .order('module_number'),
          
          // 3. Buscar PEIs do PAEE em paralelo
          supabase
            .from('peis')
            .select(`
              *,
              course:courses(id, name),
              course_period:course_periods(id, period_number, period_type),
              coordinator:users!peis_coordinator_id_fkey(id, name, email)
            `)
            .eq('paee_id', paeeId)
        ]);

        if (paeeResult.error) throw paeeResult.error;
        if (peisResult.error) throw peisResult.error;

        const peiIds = (peisResult.data || []).map(p => p.id);

        // 4. Se houver PEIs, buscar dados relacionados
        let disciplinesData: any[] = [];
        let peasData: any[] = [];
        let raisData: any[] = [];

        if (peiIds.length > 0) {
          // Buscar disciplinas
          const { data: disciplinesResult, error: disciplinesError } = await supabase
            .from('pei_disciplines')
            .select(`
              *,
              discipline:disciplines(id, name),
              pei_id
            `)
            .in('pei_id', peiIds);

          if (disciplinesError) throw disciplinesError;
          disciplinesData = disciplinesResult || [];
          const disciplineIds = disciplinesData.map(d => d.id);

          if (disciplineIds.length > 0) {
            // Buscar PEAs
            const { data: peasResult, error: peasError } = await supabase
              .from('peas')
              .select(`
                *,
                teacher:users!peas_teacher_id_fkey(id, name, email),
                pei_discipline:pei_disciplines(
                  id,
                  discipline:disciplines(id, name),
                  pei:peis(id, course:courses(name))
                )
              `)
              .in('pei_discipline_id', disciplineIds);

            if (peasError) throw peasError;
            peasData = peasResult || [];
            const peaIds = peasData.map(p => p.id);

            if (peaIds.length > 0) {
              // Buscar RAIs
              const { data: raisResult, error: raisError } = await supabase
                .from('rais')
                .select(`
                  *,
                  pea:peas(
                    id,
                    teacher:users!peas_teacher_id_fkey(name),
                    pei_discipline:pei_disciplines(
                      discipline:disciplines(name),
                      pei:peis(course:courses(name))
                    )
                  )
                `)
                .in('pea_id', peaIds);

              if (raisError) throw raisError;
              raisData = raisResult || [];
            }
          }
        }

        setData({
          paee: { ...paeeResult.data, modules: paeeModulesResult.data || [] },
          peis: peisResult.data || [],
          allPEAs: peasData,
          allRAIs: raisData,
          loading: false
        });

      } catch (error: any) {
        console.error('Erro ao buscar dados do PAEE:', error);
        toast({
          variant: "destructive",
          title: "Erro ao carregar dados",
          description: error.message
        });
        setData(prev => ({ ...prev, loading: false }));
      }
    };

    fetchData();
  }, [paeeId, toast]);

  return data;
};
