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
        
        // Garantir que pega os IDs corretamente, independente da estrutura
        const disciplineIds = peis.flatMap(pei => {
          const disciplines = pei.pei_disciplines || [];
          return disciplines.map(d => d.id).filter(Boolean); // Remove undefined/null
        });

        console.log('🔍 DEBUG PEIs:', {
          peisCount: peis.length,
          firstPEI: peis[0],
          disciplineIds: disciplineIds
        });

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

        console.log('🔍 DEBUG PEAs:', {
          peasCount: peasData?.length || 0,
          firstPEA: peasData?.[0]
        });

        // Query 3: Buscar RAIs de forma otimizada usando pea_id
        let raisData = [];
        if (peasData && peasData.length > 0) {
          const peaIds = peasData.map(p => p.id);
          
          console.log('🔍 DEBUG: Buscando RAIs para PEAs:', peaIds);
          
          const { data, error } = await supabase
            .from('rais')
            .select(`
              *,
              pea:peas(
                id,
                teacher:users!peas_teacher_id_fkey(name, email),
                pei_discipline:pei_disciplines(
                  discipline:disciplines(name),
                  pei:peis(course:courses(name))
                )
              )
            `)
            .in('pea_id', peaIds);
          
          if (error) {
            console.error('❌ Erro ao buscar RAIs:', error);
          } else {
            raisData = data || [];
            console.log('✅ RAIs encontrados:', {
              count: raisData.length,
              raiIds: raisData.map(r => r.id),
              firstRAI: raisData[0]
            });
          }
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
