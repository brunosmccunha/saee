import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { RAI } from '@/types/raiTypes';

export const useRAIs = () => {
  const [rais, setRais] = useState<RAI[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  
  const fetchRAIs = useCallback(async () => {
    try {
      setLoading(true);

      // 0. Buscar tipo de usuário e verificar se é admin de grupo
      const { data: { user } } = await supabase.auth.getUser();
      let studentFilter: string[] | null = null;
      
      if (user) {
        const { data: currentUser } = await supabase
          .from('users')
          .select('id, type')
          .eq('email', user.email)
          .single();

        // ✨ FASE 2: Verificar se é admin de grupo
        const { data: userProfiles } = await supabase
          .from('user_profiles')
          .select('profile_id, profiles(name, group_id)')
          .eq('user_id', currentUser?.id || '');

        const isGroupAdmin = userProfiles?.some(up => 
          up.profiles?.name === 'Administradores' || 
          up.profiles?.name === 'CLAI'
        );

        // Admin de grupo não precisa de filtro - vê todos do grupo via RLS
        if (isGroupAdmin) {
          studentFilter = null;
        } else if (currentUser?.type === 'Responsável') {
          const { data: minors } = await supabase
            .from('users')
            .select('id')
            .eq('responsible_id', currentUser.id);
          
          studentFilter = minors?.map(m => m.id) || [];
          
          if (studentFilter.length === 0) {
            setRais([]);
            setLoading(false);
            return;
          }
        } else if (currentUser?.type === 'Docente') {
          // Filtro para coordenadores (não admins)
          const { data: coordinatedCourses } = await supabase
            .from('courses')
            .select('id')
            .eq('coordenador_id', currentUser.id);
          
          if (coordinatedCourses && coordinatedCourses.length > 0) {
            const courseIds = coordinatedCourses.map(c => c.id);
            
            // Buscar student_ids via peis.course_id (direto)
            const { data: courseStudents } = await supabase
              .from('peis')
              .select('paee:paees(student_id)')
              .in('course_id', courseIds);
            
            studentFilter = courseStudents
              ?.map(cs => cs.paee?.student_id)
              .filter(Boolean) as string[] || [];
            
            if (studentFilter.length === 0) {
              setRais([]);
              setLoading(false);
              return;
            }
          }
        }
      }

      // 1. Buscar RAIs base
      const { data: raisData, error: raisError } = await supabase
        .from('rais')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (raisError) throw raisError;
      if (!raisData || raisData.length === 0) {
        setRais([]);
        return;
      }

      // 2. Buscar PEAs relacionados
      const peaIds = raisData.map(r => r.pea_id).filter(Boolean);
      const { data: peasData } = await supabase
        .from('peas')
        .select('id, teacher_id, pei_discipline_id')
        .in('id', peaIds);

      // 3. Buscar PEI Disciplines
      const peiDisciplineIds = peasData?.map(p => p.pei_discipline_id).filter(Boolean) || [];
      const { data: peiDisciplinesData } = await supabase
        .from('pei_disciplines')
        .select('id, pei_id, discipline_id')
        .in('id', peiDisciplineIds);

      // 4. Buscar PEIs
      const peiIds = peiDisciplinesData?.map(pd => pd.pei_id).filter(Boolean) || [];
      const { data: peisData } = await supabase
        .from('peis')
        .select('id, paee_id, course_period_id')
        .in('id', peiIds);

      // 5. Buscar PAEEs
      const paeeIds = peisData?.map(p => p.paee_id).filter(Boolean) || [];
      const { data: paeesData } = await supabase
        .from('paees')
        .select('id, student_id')
        .in('id', paeeIds);

      // 6. Buscar Course Periods
      const coursePeriodIds = peisData?.map(p => p.course_period_id).filter(Boolean) || [];
      const { data: coursePeriodsData } = await supabase
        .from('course_periods')
        .select('id, period_number, period_type, course_id')
        .in('id', coursePeriodIds);

      // 7. Buscar Courses
      const courseIds = coursePeriodsData?.map(cp => cp.course_id).filter(Boolean) || [];
      const { data: coursesData } = await supabase
        .from('courses')
        .select('id, name')
        .in('id', courseIds);

      // 8. Buscar Disciplines
      const disciplineIds = peiDisciplinesData?.map(pd => pd.discipline_id).filter(Boolean) || [];
      const { data: disciplinesData } = await supabase
        .from('disciplines')
        .select('id, name')
        .in('id', disciplineIds);

      // 9. Buscar Users (students e teachers)
      const studentIds = paeesData?.map(pa => pa.student_id).filter(Boolean) || [];
      const teacherIds = peasData?.map(p => p.teacher_id).filter(Boolean) || [];
      const allUserIds = [...new Set([...studentIds, ...teacherIds])];
      
      const { data: usersData } = await supabase
        .from('users')
        .select('id, name, email, identifier')
        .in('id', allUserIds);

      // Criar Maps para lookup rápido
      const peasMap = new Map(peasData?.map(p => [p.id, p]) || []);
      const peiDisciplinesMap = new Map(peiDisciplinesData?.map(pd => [pd.id, pd]) || []);
      const peisMap = new Map(peisData?.map(p => [p.id, p]) || []);
      const paeesMap = new Map(paeesData?.map(pa => [pa.id, pa]) || []);
      const coursePeriodsMap = new Map(coursePeriodsData?.map(cp => [cp.id, cp]) || []);
      const coursesMap = new Map(coursesData?.map(c => [c.id, c]) || []);
      const disciplinesMap = new Map(disciplinesData?.map(d => [d.id, d]) || []);
      const usersMap = new Map(usersData?.map(u => [u.id, u]) || []);

      // Montar dados enriquecidos
      let enrichedRais = raisData.map(rai => {
        const pea = peasMap.get(rai.pea_id);
        if (!pea) return rai;

        const peiDiscipline = peiDisciplinesMap.get(pea.pei_discipline_id);
        if (!peiDiscipline) return { ...rai, pea };

        const pei = peisMap.get(peiDiscipline.pei_id);
        if (!pei) return { ...rai, pea: { ...pea, pei_discipline: peiDiscipline } };

        const paee = paeesMap.get(pei.paee_id);
        const coursePeriod = pei.course_period_id ? coursePeriodsMap.get(pei.course_period_id) : null;
        const course = coursePeriod?.course_id ? coursesMap.get(coursePeriod.course_id) : null;
        const discipline = disciplinesMap.get(peiDiscipline.discipline_id);
        const teacher = usersMap.get(pea.teacher_id);
        const student = paee?.student_id ? usersMap.get(paee.student_id) : null;

        return {
          ...rai,
          pea: {
            id: pea.id,
            teacher: teacher ? { id: teacher.id, name: teacher.name, email: teacher.email } : null,
            pei_discipline: {
              id: peiDiscipline.id,
              discipline: discipline ? { id: discipline.id, name: discipline.name } : null,
              pei: {
                id: pei.id,
                paee: paee ? {
                  student_id: paee.student_id,
                  student: student ? { 
                    id: student.id, 
                    name: student.name, 
                    identifier: student.identifier 
                  } : null
                } : null,
                course_period: coursePeriod ? {
                  period_number: coursePeriod.period_number,
                  period_type: coursePeriod.period_type,
                  course: course ? { name: course.name } : null
                } : null
              }
            }
          }
        };
      });

      // Filtrar por responsável se necessário
      if (studentFilter) {
        enrichedRais = enrichedRais.filter(rai => {
          const studentId = (rai as any).pea?.pei_discipline?.pei?.paee?.student_id;
          return studentId && studentFilter!.includes(studentId);
        });
      }

      setRais(enrichedRais as any);
    } catch (error: any) {
      console.error('❌ [useRAIs] Erro:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar RAIs",
        description: error.message
      });
      setRais([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const createRAI = useCallback(async (peaId: string) => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      const { data: userRecord } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user?.email)
        .single();

      // Buscar periodicidade do PEA para herdar
      const { data: peaData } = await supabase
        .from('peas')
        .select('periodicidade_avaliacao, dias_aviso_antecipado')
        .eq('id', peaId)
        .maybeSingle();

      const { data, error } = await supabase
        .from('rais')
        .insert({
          pea_id: peaId,
          created_by: userRecord?.id,
          status: 'Em elaboração',
          periodicidade_avaliacao: peaData?.periodicidade_avaliacao,
          dias_aviso_antecipado: peaData?.dias_aviso_antecipado || 7
        })
        .select()
        .single();
      
      if (error) throw error;
      
      toast({
        title: "RAI criado com sucesso",
        description: "Agora você pode preencher o RAI."
      });
      
      fetchRAIs();
      return data;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao criar RAI",
        description: error.message
      });
      return null;
    }
  }, [fetchRAIs, toast]);
  
  useEffect(() => {
    fetchRAIs();
  }, [fetchRAIs]);
  
  return {
    rais,
    loading,
    fetchRAIs,
    createRAI
  };
};
