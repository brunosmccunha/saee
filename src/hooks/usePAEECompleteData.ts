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
        // ============================================
        // FASE 2: OTIMIZAÇÃO - Queries em lote sem JOINs aninhados
        // ============================================
        
        // 1. BUSCAR DADOS BÁSICOS EM PARALELO (sem JOINs complexos)
        const [paeeResult, paeeModulesResult, peisBasicResult] = await Promise.all([
          // PAEE com estudante
          supabase
            .from('paees')
            .select('*, student_id')
            .eq('id', paeeId)
            .single(),
          
          // Módulos do PAEE
          supabase
            .from('paee_modules')
            .select('*')
            .eq('paee_id', paeeId)
            .order('module_number'),
          
          // PEIs (SEM nested JOINs)
          supabase
            .from('peis')
            .select('id, course_id, course_period_id, coordinator_id, status, school_year, school_semester, turno, paee_id, created_at')
            .eq('paee_id', paeeId)
        ]);

        if (paeeResult.error) throw paeeResult.error;
        if (peisBasicResult.error) throw peisBasicResult.error;

        const peiIds = (peisBasicResult.data || []).map(p => p.id);

        // 2. ENRIQUECER DADOS EM PARALELO (queries separadas, mais rápido)
        const enrichmentPromises = [];

        // Buscar student
        if (paeeResult.data?.student_id) {
          enrichmentPromises.push(
            supabase
              .from('users')
              .select('id, name, identifier, email, birth_date')
              .eq('id', paeeResult.data.student_id)
              .single()
              .then(r => ({ type: 'student', data: r.data }))
          );
        }

        // Buscar courses dos PEIs
        const courseIds = Array.from(new Set((peisBasicResult.data || []).map(p => String(p.course_id))));
        if (courseIds.length > 0) {
          enrichmentPromises.push(
            supabase
              .from('courses')
              .select('id, name')
              .in('id', courseIds)
              .then(r => ({ type: 'courses', data: r.data || [] }))
          );
        }

        // Buscar course_periods dos PEIs
        const periodIds = Array.from(new Set((peisBasicResult.data || []).map(p => p.course_period_id).filter(Boolean).map(String)));
        if (periodIds.length > 0) {
          enrichmentPromises.push(
            supabase
              .from('course_periods')
              .select('id, period_number, period_type')
              .in('id', periodIds)
              .then(r => ({ type: 'periods', data: r.data || [] }))
          );
        }

        // Buscar coordinators dos PEIs
        const coordinatorIds = Array.from(new Set((peisBasicResult.data || []).map(p => p.coordinator_id).filter(Boolean).map(String)));
        if (coordinatorIds.length > 0) {
          enrichmentPromises.push(
            supabase
              .from('users')
              .select('id, name, email')
              .in('id', coordinatorIds)
              .then(r => ({ type: 'coordinators', data: r.data || [] }))
          );
        }

        // 3. BUSCAR DISCIPLINES, PEAs e RAIs em paralelo (se houver PEIs)
        if (peiIds.length > 0) {
          enrichmentPromises.push(
            supabase
              .from('pei_disciplines')
              .select('id, pei_id, discipline_id, needs_adaptation, justification')
              .in('pei_id', peiIds as string[])
              .then(r => ({ type: 'disciplines', data: r.data || [] }))
          );
        }

        // Resolver todas as queries de enriquecimento em paralelo
        const enrichmentResults = await Promise.all(enrichmentPromises);

        // Organizar dados enriquecidos
        const enrichedData: any = {
          student: null,
          courses: [],
          periods: [],
          coordinators: [],
          disciplines: []
        };

        enrichmentResults.forEach(result => {
          if (result.type === 'student') enrichedData.student = result.data;
          else enrichedData[result.type] = result.data;
        });

        // 4. BUSCAR DADOS RELACIONADOS ÀS DISCIPLINAS (se houver)
        const disciplineIds = enrichedData.disciplines.map((d: any) => d.id as string);
        let peasData: any[] = [];
        let raisData: any[] = [];

        if (disciplineIds.length > 0) {
          // Buscar disciplinas (nomes)
          const uniqueDisciplineIds: string[] = Array.from(new Set(enrichedData.disciplines.map((d: any) => String(d.discipline_id))));
          const [disciplinesNamesResult, peasBasicResult] = await Promise.all([
            supabase
              .from('disciplines')
              .select('id, name')
              .in('id', uniqueDisciplineIds),
            
            // PEAs (SEM nested JOINs)
            supabase
              .from('peas')
              .select('id, pei_discipline_id, teacher_id, status, created_at')
              .in('pei_discipline_id', disciplineIds)
          ]);

          // Enriquecer PEAs com teachers
          if (peasBasicResult.data && peasBasicResult.data.length > 0) {
            const teacherIds = Array.from(new Set(peasBasicResult.data.map(p => String(p.teacher_id))));
            const { data: teachers } = await supabase
              .from('users')
              .select('id, name, email')
              .in('id', teacherIds);

            peasData = peasBasicResult.data.map(pea => ({
              ...pea,
              teacher: teachers?.find(t => t.id === pea.teacher_id),
              pei_discipline: enrichedData.disciplines.find((d: any) => d.id === pea.pei_discipline_id)
            }));

            // Buscar RAIs dos PEAs
            const peaIds = peasData.map(p => String(p.id));
            if (peaIds.length > 0) {
              const { data: raisResult } = await supabase
                .from('rais')
                .select('id, pea_id, status, created_at')
                .in('pea_id', peaIds);

              raisData = raisResult || [];
            }
          }

          // Enriquecer disciplines com nomes
          enrichedData.disciplines = enrichedData.disciplines.map((d: any) => ({
            ...d,
            discipline: disciplinesNamesResult.data?.find(dn => dn.id === d.discipline_id)
          }));
        }

        // 5. MONTAR OBJETO FINAL (enriquecimento no frontend)
        const enrichedPeis = peisBasicResult.data?.map(pei => ({
          ...pei,
          course: enrichedData.courses.find((c: any) => c.id === pei.course_id),
          course_period: enrichedData.periods.find((p: any) => p.id === pei.course_period_id),
          coordinator: enrichedData.coordinators.find((c: any) => c.id === pei.coordinator_id)
        }));

        setData({
          paee: { 
            ...paeeResult.data, 
            student: enrichedData.student,
            modules: paeeModulesResult.data || [] 
          },
          peis: enrichedPeis || [],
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
