import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface PEICompleteData {
  pei: any;
  paee: any;
  student: any;
  disciplines: any[];
  peas: any[];
  rais: any[];
  loading: boolean;
}

export const usePEICompleteData = (peiId: string | undefined) => {
  const [data, setData] = useState<PEICompleteData>({
    pei: null,
    paee: null,
    student: null,
    disciplines: [],
    peas: [],
    rais: [],
    loading: true
  });
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      if (!peiId) return;

      try {
        // CARREGAR TUDO EM PARALELO para melhor performance
        const [peiResult, disciplinesResult] = await Promise.all([
          // 1. Buscar PEI com relacionamentos
          supabase
            .from('peis')
            .select(`
              *,
              course:courses(id, name),
              course_period:course_periods(id, period_number, period_type),
              coordinator:users!peis_coordinator_id_fkey(id, name, email),
              paee:paees(
                *,
                student:users!paees_student_id_fkey(id, name, identifier, email, birth_date)
              )
            `)
            .eq('id', peiId)
            .single(),
          
          // 2. Buscar disciplinas do PEI em paralelo
          supabase
            .from('pei_disciplines')
            .select(`
              *,
              discipline:disciplines(id, name)
            `)
            .eq('pei_id', peiId)
        ]);

        if (peiResult.error) throw peiResult.error;
        if (disciplinesResult.error) throw disciplinesResult.error;

        const disciplineIds = (disciplinesResult.data || []).map(d => d.id);

        // 3. Se houver disciplinas, buscar PEAs e RAIs em paralelo
        let peasData: any[] = [];
        let raisData: any[] = [];

        if (disciplineIds.length > 0) {
          const [peasResult, raisPromise] = await Promise.all([
            // Buscar PEAs das disciplinas
            supabase
              .from('peas')
              .select(`
                *,
                teacher:users!peas_teacher_id_fkey(id, name, email),
                pei_discipline:pei_disciplines(
                  id,
                  discipline:disciplines(id, name)
                )
              `)
              .in('pei_discipline_id', disciplineIds),
            
            // Preparar promise para RAIs (será resolvida após termos os IDs dos PEAs)
            Promise.resolve()
          ]);

          peasData = peasResult.data || [];

          // 4. Buscar RAIs dos PEAs
          const peaIds = peasData.map(p => p.id);
          if (peaIds.length > 0) {
            const { data: raisResult } = await supabase
              .from('rais')
              .select(`
                *,
                pea:peas(
                  id,
                  teacher:users!peas_teacher_id_fkey(name),
                  pei_discipline:pei_disciplines(
                    discipline:disciplines(name)
                  )
                )
              `)
              .in('pea_id', peaIds);
            
            raisData = raisResult || [];
          }
        }

        setData({
          pei: peiResult.data,
          paee: peiResult.data.paee,
          student: peiResult.data.paee?.student,
          disciplines: disciplinesResult.data || [],
          peas: peasData,
          rais: raisData,
          loading: false
        });

      } catch (error: any) {
        console.error('Erro ao buscar dados do PEI:', error);
        toast({
          variant: "destructive",
          title: "Erro ao carregar dados",
          description: error.message
        });
        setData(prev => ({ ...prev, loading: false }));
      }
    };

    fetchData();
  }, [peiId, toast]);

  return data;
};
