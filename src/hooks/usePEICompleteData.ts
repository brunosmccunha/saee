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
        // ============================================
        // FASE 2: OTIMIZAÇÃO - Queries sem JOINs aninhados
        // ============================================
        
        // 1. BUSCAR PEI BÁSICO (sem nested JOINs)
        const { data: peiBasic, error: peiError } = await supabase
          .from('peis')
          .select('id, paee_id, course_id, course_period_id, coordinator_id, status, school_year, school_semester, turno, created_at')
          .eq('id', peiId)
          .single();

        if (peiError) throw peiError;
        if (!peiBasic) throw new Error('PEI não encontrado');

        // 2. BUSCAR DADOS RELACIONADOS EM PARALELO
        const [
          paeeResult,
          courseResult,
          periodResult,
          coordinatorResult,
          disciplinesResult
        ] = await Promise.all([
          // PAEE
          supabase
            .from('paees')
            .select('id, student_id, group_id, status, authorization_status, created_at')
            .eq('id', peiBasic.paee_id)
            .single(),
          
          // Course
          supabase
            .from('courses')
            .select('id, name')
            .eq('id', peiBasic.course_id)
            .single(),
          
          // Period (se existir)
          peiBasic.course_period_id
            ? supabase
                .from('course_periods')
                .select('id, period_number, period_type')
                .eq('id', peiBasic.course_period_id)
                .single()
            : Promise.resolve({ data: null }),
          
          // Coordinator (se existir)
          peiBasic.coordinator_id
            ? supabase
                .from('users')
                .select('id, name, email')
                .eq('id', peiBasic.coordinator_id)
                .single()
            : Promise.resolve({ data: null }),
          
          // Disciplines
          supabase
            .from('pei_disciplines')
            .select('id, pei_id, discipline_id, needs_adaptation, justification')
            .eq('pei_id', peiId)
        ]);

        // 3. BUSCAR STUDENT
        const { data: student } = paeeResult.data?.student_id
          ? await supabase
              .from('users')
              .select('id, name, identifier, email, birth_date')
              .eq('id', paeeResult.data.student_id)
              .single()
          : { data: null };

        // 4. ENRIQUECER DISCIPLINES COM NOMES
        const disciplineIds = (disciplinesResult.data || []).map(d => d.discipline_id);
        const { data: disciplineNames } = disciplineIds.length > 0
          ? await supabase
              .from('disciplines')
              .select('id, name')
              .in('id', disciplineIds)
          : { data: [] };

        const enrichedDisciplines = (disciplinesResult.data || []).map(d => ({
          ...d,
          discipline: disciplineNames?.find(dn => dn.id === d.discipline_id)
        }));

        // 5. BUSCAR PEAs (se houver disciplinas)
        let peasData: any[] = [];
        let raisData: any[] = [];

        if (enrichedDisciplines.length > 0) {
          const peiDisciplineIds = enrichedDisciplines.map(d => d.id);
          
          // PEAs básicos
          const { data: peasBasic } = await supabase
            .from('peas')
            .select('id, pei_discipline_id, teacher_id, status, created_at')
            .in('pei_discipline_id', peiDisciplineIds);

          if (peasBasic && peasBasic.length > 0) {
            // Buscar teachers
            const teacherIds = [...new Set(peasBasic.map(p => p.teacher_id))];
            const { data: teachers } = await supabase
              .from('users')
              .select('id, name, email')
              .in('id', teacherIds);

            // Enriquecer PEAs
            peasData = peasBasic.map(pea => ({
              ...pea,
              teacher: teachers?.find(t => t.id === pea.teacher_id),
              pei_discipline: enrichedDisciplines.find(d => d.id === pea.pei_discipline_id)
            }));

            // Buscar RAIs
            const peaIds = peasData.map(p => p.id);
            if (peaIds.length > 0) {
              const { data: raisBasic } = await supabase
                .from('rais')
                .select('id, pea_id, status, created_at')
                .in('pea_id', peaIds);

              raisData = (raisBasic || []).map(rai => ({
                ...rai,
                pea: peasData.find(p => p.id === rai.pea_id)
              }));
            }
          }
        }

        // 6. MONTAR OBJETO FINAL
        const enrichedPei = {
          ...peiBasic,
          course: courseResult.data,
          course_period: periodResult.data,
          coordinator: coordinatorResult.data,
          paee: {
            ...paeeResult.data,
            student
          }
        };

        setData({
          pei: enrichedPei,
          paee: enrichedPei.paee,
          student,
          disciplines: enrichedDisciplines,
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
