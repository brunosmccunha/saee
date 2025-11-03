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
        // 1. Buscar PEI com relacionamentos
        const { data: peiData, error: peiError } = await supabase
          .from('peis')
          .select(`
            *,
            course:courses(id, name),
            course_period:course_periods!peis_course_period_id_fkey(id, period_number, period_type),
            coordinator:users!peis_coordinator_id_fkey(id, name, email),
            paee:paees(
              *,
              student:users!paees_student_id_fkey(id, name, identifier, email, birth_date)
            )
          `)
          .eq('id', peiId)
          .maybeSingle();

        if (peiError) throw peiError;

        // 2. Buscar disciplinas do PEI
        const { data: disciplinesData } = await supabase
          .from('pei_disciplines')
          .select(`
            *,
            discipline:disciplines(id, name)
          `)
          .eq('pei_id', peiId);

        const disciplineIds = (disciplinesData || []).map(d => d.id);

        // 3. Buscar PEAs das disciplinas
        const { data: peasData } = await supabase
          .from('peas')
          .select(`
            *,
            teacher:users!peas_teacher_id_fkey(id, name, email),
            pei_discipline:pei_disciplines(
              id,
              discipline:disciplines(id, name)
            )
          `)
          .in('pei_discipline_id', disciplineIds);

        // 4. Buscar RAIs dos PEAs
        const peaIds = (peasData || []).map(p => p.id);
        const { data: raisData } = await supabase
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

        setData({
          pei: peiData,
          paee: peiData.paee,
          student: peiData.paee?.student,
          disciplines: disciplinesData || [],
          peas: peasData || [],
          rais: raisData || [],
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
