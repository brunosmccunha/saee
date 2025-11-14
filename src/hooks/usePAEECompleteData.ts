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
        // Query 1: Buscar PAEE sem foreign key joins
        const { data: paeeRecord, error: paeeError } = await supabase
          .from('paees')
          .select('*, paee_modules(module_number, module_data, completed, updated_at)')
          .eq('id', paeeId)
          .single();

        if (paeeError) throw paeeError;

        // Query 2: Buscar student separadamente
        console.log('[PAEE Complete Data] 🔍 Buscando student:', paeeRecord.student_id);
        let studentData = null;
        if (paeeRecord?.student_id) {
          const { data: student, error: studentError } = await supabase
            .from('users')
            .select('id, name, identifier, email, birth_date')
            .eq('id', paeeRecord.student_id)
            .maybeSingle();
            
          if (studentError) {
            console.error('[PAEE Complete Data] ❌ Erro ao buscar student:', studentError);
            console.error('[PAEE Complete Data] Detalhes:', {
              message: studentError.message,
              details: studentError.details,
              hint: studentError.hint,
              code: studentError.code
            });
          } else if (student) {
            console.log('[PAEE Complete Data] ✅ Student encontrado:', student);
            studentData = student;
          } else {
            console.warn('[PAEE Complete Data] ⚠️ Student não encontrado');
          }
        }

        // Enriquecer PAEE
        const paeeData = {
          ...paeeRecord,
          student: studentData
        };

        // Query 3: Buscar PEIs com suas relações
        const { data: peisBasic } = await supabase
          .from('peis')
          .select('*, pei_disciplines(id, discipline_id)')
          .eq('paee_id', paeeId);

        const peis = peisBasic || [];

        // Query 4: Buscar courses, course_periods, coordinators em paralelo
        const courseIds = [...new Set(peis.map(p => p.course_id).filter(Boolean))];
        const coursePeriodIds = [...new Set(peis.map(p => p.course_period_id).filter(Boolean))];
        const coordinatorIds = [...new Set(peis.map(p => p.coordinator_id).filter(Boolean))];

        const [coursesRes, coursePeriodsRes, coordinatorsRes] = await Promise.all([
          courseIds.length > 0 
            ? supabase.from('courses').select('id, name').in('id', courseIds)
            : Promise.resolve({ data: [] }),
          coursePeriodIds.length > 0
            ? supabase.from('course_periods').select('id, period_number, period_type').in('id', coursePeriodIds)
            : Promise.resolve({ data: [] }),
          coordinatorIds.length > 0
            ? supabase.from('users').select('id, name, email').in('id', coordinatorIds)
            : Promise.resolve({ data: [] })
        ]);

        // Maps para lookup
        const coursesMap = new Map((coursesRes.data || []).map(c => [c.id, c]));
        const coursePeriodsMap = new Map((coursePeriodsRes.data || []).map(cp => [cp.id, cp]));
        const coordinatorsMap = new Map((coordinatorsRes.data || []).map(coord => [coord.id, coord]));

        // Enriquecer PEIs
        const enrichedPeis = peis.map(pei => ({
          ...pei,
          course: coursesMap.get(pei.course_id) || null,
          course_period: coursePeriodsMap.get(pei.course_period_id) || null,
          coordinator: coordinatorsMap.get(pei.coordinator_id) || null
        }));
        // Query 5: Buscar disciplines para os pei_disciplines
        const disciplineIds = [...new Set(
          enrichedPeis.flatMap(p => 
            (p.pei_disciplines || []).map((pd: any) => pd.discipline_id)
          ).filter(Boolean)
        )];

        const { data: disciplinesData } = await supabase
          .from('disciplines')
          .select('id, name')
          .in('id', disciplineIds);

        const disciplinesMap = new Map((disciplinesData || []).map(d => [d.id, d]));

        // Enriquecer pei_disciplines com discipline data
        const fullyEnrichedPeis = enrichedPeis.map(pei => ({
          ...pei,
          pei_disciplines: (pei.pei_disciplines || []).map((pd: any) => ({
            id: pd.id,
            discipline: disciplinesMap.get(pd.discipline_id) || null
          }))
        }));

        const peiDisciplineIds = fullyEnrichedPeis.flatMap(p => 
          (p.pei_disciplines || []).map((pd: any) => pd.id)
        ).filter(Boolean);

        // Query 6: Buscar PEAs sem foreign key joins
        let peasData: any[] = [];
        if (peiDisciplineIds.length > 0) {
          const { data: peasBasic } = await supabase
            .from('peas')
            .select('id, teacher_id, pei_discipline_id')
            .in('pei_discipline_id', peiDisciplineIds);

          if (peasBasic && peasBasic.length > 0) {
            // Buscar teachers separadamente
            const teacherIds = [...new Set(peasBasic.map(p => p.teacher_id).filter(Boolean))];
            const { data: teachersData } = await supabase
              .from('users')
              .select('id, name, email')
              .in('id', teacherIds);

            const teachersMap = new Map((teachersData || []).map(t => [t.id, t]));

            // Enriquecer PEAs
            peasData = peasBasic.map(pea => ({
              ...pea,
              teacher: teachersMap.get(pea.teacher_id) || null,
              pei_discipline: {
                id: pea.pei_discipline_id,
                discipline: null, // será enriquecido depois se necessário
                pei: null
              }
            }));
          }
        }

        // Query 7: Buscar RAIs para os PEAs
        let raisData = [];
        if (peasData && peasData.length > 0) {
          const peaIds = peasData.map(p => p.id);

          const { data, error } = await supabase
            .from('rais')
            .select('*')
            .in('pea_id', peaIds);
          
          if (!error && data) {
            raisData = data;
          }
        }

        setData({
          paee: paeeData,
          peis: fullyEnrichedPeis,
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
