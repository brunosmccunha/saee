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
        // Query 1: Buscar PAEE + Módulos + PEIs com disciplinas (tudo em uma query)
        const { data: paeeData, error: paeeError } = await supabase
          .from('paees')
          .select(`
            *,
            student:users!paees_student_id_fkey(id, name, identifier, email, birth_date),
            paee_modules(module_number, module_data, completed, updated_at),
            peis(
              *,
              course:courses(id, name),
              course_period:course_periods(id, period_number, period_type),
              coordinator:users!peis_coordinator_id_fkey(id, name, email),
              pei_disciplines(
                id,
                discipline:disciplines(id, name)
              )
            )
          `)
          .eq('id', paeeId)
          .single();

        if (paeeError) throw paeeError;

        const peis = paeeData.peis || [];
        const disciplineIds = peis.flatMap(pei => 
          (pei.pei_disciplines || []).map(d => d.id)
        );

        if (disciplineIds.length === 0) {
          setData({
            paee: paeeData,
            peis: peis,
            allPEAs: [],
            allRAIs: [],
            loading: false
          });
          return;
        }

        // Query 2: Buscar PEAs
        const { data: peasData } = await supabase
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

        const peaIds = (peasData || []).map(p => p.id);

        console.log('🔍 DEBUG RAI:', {
          peasCount: peasData?.length || 0,
          peaIds: peaIds,
          disciplineIds: disciplineIds
        });

        // Query 3: Buscar RAIs (melhorado para buscar mesmo sem PEA IDs)
        let raisData = [];
        if (peaIds.length > 0) {
          const { data } = await supabase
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
          raisData = data || [];
          
          console.log('🔍 DEBUG RAI Result:', {
            raisCount: raisData?.length || 0,
            firstRAI: raisData?.[0]
          });
        } else if (disciplineIds.length > 0) {
          // Busca alternativa: se não houver PEAs, tentar buscar RAIs através das disciplinas
          const { data: raisViaDisc } = await supabase
            .from('rais')
            .select(`
              *,
              pea:peas!inner(
                id,
                pei_discipline_id,
                teacher:users!peas_teacher_id_fkey(name),
                pei_discipline:pei_disciplines(
                  discipline:disciplines(name),
                  pei:peis(course:courses(name))
                )
              )
            `)
            .in('pea.pei_discipline_id', disciplineIds);
          
          raisData = raisViaDisc || [];
          
          console.log('🔍 DEBUG RAI via Disciplines:', {
            raisCount: raisData?.length || 0
          });
        }

        setData({
          paee: paeeData,
          peis: peis,
          allPEAs: peasData || [],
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
