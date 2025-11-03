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
        // 1. Buscar PAEE com estudante e módulos
        const { data: paeeData, error: paeeError } = await supabase
          .from('paees')
          .select(`
            *,
            student:users!paees_student_id_fkey(id, name, identifier, email, birth_date)
          `)
          .eq('id', paeeId)
          .single();

        if (paeeError) throw paeeError;

        // 2. Buscar módulos do PAEE
        const { data: paeeModules } = await supabase
          .from('paee_modules')
          .select('*')
          .eq('paee_id', paeeId)
          .order('module_number');

        // 3. Buscar todos os PEIs do PAEE
        const { data: peisData, error: peisError } = await supabase
          .from('peis')
          .select(`
            *,
            course:courses(id, name),
            course_period:course_periods(id, period_number, period_type),
            coordinator:users!peis_coordinator_id_fkey(id, name, email)
          `)
          .eq('paee_id', paeeId);

        if (peisError) throw peisError;

        const peiIds = (peisData || []).map(p => p.id);

        // 4. Buscar disciplinas de todos os PEIs
        const { data: disciplinesData } = await supabase
          .from('pei_disciplines')
          .select(`
            *,
            discipline:disciplines(id, name),
            pei_id
          `)
          .in('pei_id', peiIds);

        // 5. Buscar todos os PEAs
        const disciplineIds = (disciplinesData || []).map(d => d.id);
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

        // 6. Buscar todos os RAIs
        const peaIds = (peasData || []).map(p => p.id);
        const { data: raisData } = await supabase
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

        setData({
          paee: { ...paeeData, modules: paeeModules || [] },
          peis: peisData || [],
          allPEAs: peasData || [],
          allRAIs: raisData || [],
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
