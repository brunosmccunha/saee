import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface RAI {
  id: string;
  pea_id: string;
  status: string;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  prazo_conclusao?: string;
  pea?: {
    id: string;
    teacher?: {
      id: string;
      name: string;
      email: string;
    };
    pei_discipline?: {
      id: string;
      discipline?: {
        id: string;
        name: string;
      };
      pei?: {
        id: string;
        school_year: number;
        school_semester: string;
        turno?: string;
        course?: {
          id: string;
          name: string;
        };
        course_period?: {
          period_number: number;
          period_type: string;
        };
        paee?: {
          id: string;
          student?: {
            id: string;
            name: string;
            identifier?: string;
          };
        };
      };
    };
  };
}

export const useRAIsByPEAs = (peaIds: string[] = []) => {
  const [rais, setRais] = useState<RAI[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchRAIs = useCallback(async () => {
    // Se não há PEAs, não buscar nada
    if (!peaIds || peaIds.length === 0) {
      setRais([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // Query simples: apenas RAIs dos PEAs específicos
      const { data: raisData, error: raisError } = await supabase
        .from('rais')
        .select('*')
        .in('pea_id', peaIds);

      if (raisError) throw raisError;

      if (!raisData || raisData.length === 0) {
        setRais([]);
        return;
      }

      // Buscar PEAs enriquecidos (já temos peaIds)
      const { data: peasData, error: peasError } = await supabase
        .from('peas')
        .select(`
          id,
          teacher_id,
          pei_discipline_id
        `)
        .in('id', peaIds);

      if (peasError) throw peasError;

      // Buscar teachers
      const teacherIds = peasData?.map(p => p.teacher_id).filter(Boolean) || [];
      let teachersMap: Record<string, any> = {};
      
      if (teacherIds.length > 0) {
        const { data: teachersData } = await supabase
          .from('users')
          .select('id, name, email')
          .in('id', teacherIds);
        
        teachersMap = (teachersData || []).reduce((acc, t) => {
          acc[t.id] = t;
          return acc;
        }, {} as Record<string, any>);
      }

      // Buscar pei_disciplines
      const peiDisciplineIds = peasData?.map(p => p.pei_discipline_id).filter(Boolean) || [];
      let peiDisciplinesMap: Record<string, any> = {};
      
      if (peiDisciplineIds.length > 0) {
        const { data: peiDisciplinesData } = await supabase
          .from('pei_disciplines')
          .select('id, discipline_id, pei_id')
          .in('id', peiDisciplineIds);
        
        peiDisciplinesMap = (peiDisciplinesData || []).reduce((acc, pd) => {
          acc[pd.id] = pd;
          return acc;
        }, {} as Record<string, any>);
      }

      // Buscar disciplines
      const disciplineIds = Object.values(peiDisciplinesMap).map((pd: any) => pd.discipline_id).filter(Boolean);
      let disciplinesMap: Record<string, any> = {};
      
      if (disciplineIds.length > 0) {
        const { data: disciplinesData } = await supabase
          .from('disciplines')
          .select('id, name')
          .in('id', disciplineIds);
        
        disciplinesMap = (disciplinesData || []).reduce((acc, d) => {
          acc[d.id] = d;
          return acc;
        }, {} as Record<string, any>);
      }

      // Buscar peis
      const peiIds = Object.values(peiDisciplinesMap).map((pd: any) => pd.pei_id).filter(Boolean);
      let peisMap: Record<string, any> = {};
      
      if (peiIds.length > 0) {
        const { data: peisData } = await supabase
          .from('peis')
          .select('id, school_year, school_semester, turno, course_id, course_period_id, paee_id')
          .in('id', peiIds);
        
        peisMap = (peisData || []).reduce((acc, p) => {
          acc[p.id] = p;
          return acc;
        }, {} as Record<string, any>);
      }

      // Buscar courses
      const courseIds = Object.values(peisMap).map((p: any) => p.course_id).filter(Boolean);
      let coursesMap: Record<string, any> = {};
      
      if (courseIds.length > 0) {
        const { data: coursesData } = await supabase
          .from('courses')
          .select('id, name')
          .in('id', courseIds);
        
        coursesMap = (coursesData || []).reduce((acc, c) => {
          acc[c.id] = c;
          return acc;
        }, {} as Record<string, any>);
      }

      // Buscar course_periods
      const coursePeriodIds = Object.values(peisMap).map((p: any) => p.course_period_id).filter(Boolean);
      let coursePeriodsMap: Record<string, any> = {};
      
      if (coursePeriodIds.length > 0) {
        const { data: coursePeriodsData } = await supabase
          .from('course_periods')
          .select('id, period_number, period_type')
          .in('id', coursePeriodIds);
        
        coursePeriodsMap = (coursePeriodsData || []).reduce((acc, cp) => {
          acc[cp.id] = cp;
          return acc;
        }, {} as Record<string, any>);
      }

      // Buscar paees
      const paeeIds = Object.values(peisMap).map((p: any) => p.paee_id).filter(Boolean);
      let paeesMap: Record<string, any> = {};
      
      if (paeeIds.length > 0) {
        const { data: paeesData } = await supabase
          .from('paees')
          .select('id, student_id')
          .in('id', paeeIds);
        
        paeesMap = (paeesData || []).reduce((acc, pa) => {
          acc[pa.id] = pa;
          return acc;
        }, {} as Record<string, any>);
      }

      // Buscar students
      const studentIds = Object.values(paeesMap).map((pa: any) => pa.student_id).filter(Boolean);
      let studentsMap: Record<string, any> = {};
      
      if (studentIds.length > 0) {
        const { data: studentsData } = await supabase
          .from('users')
          .select('id, name, identifier')
          .in('id', studentIds);
        
        studentsMap = (studentsData || []).reduce((acc, s) => {
          acc[s.id] = s;
          return acc;
        }, {} as Record<string, any>);
      }

      // Montar RAIs enriquecidos
      const enrichedRAIs: RAI[] = raisData.map(rai => {
        const pea = peasData?.find(p => p.id === rai.pea_id);
        if (!pea) return rai;

        const teacher = teachersMap[pea.teacher_id];
        const peiDiscipline = peiDisciplinesMap[pea.pei_discipline_id];
        const discipline = peiDiscipline ? disciplinesMap[peiDiscipline.discipline_id] : undefined;
        const pei = peiDiscipline ? peisMap[peiDiscipline.pei_id] : undefined;
        const course = pei ? coursesMap[pei.course_id] : undefined;
        const coursePeriod = pei?.course_period_id ? coursePeriodsMap[pei.course_period_id] : undefined;
        const paee = pei ? paeesMap[pei.paee_id] : undefined;
        const student = paee ? studentsMap[paee.student_id] : undefined;

        return {
          ...rai,
          pea: {
            id: pea.id,
            teacher,
            pei_discipline: peiDiscipline ? {
              id: peiDiscipline.id,
              discipline,
              pei: pei ? {
                id: pei.id,
                school_year: pei.school_year,
                school_semester: pei.school_semester,
                turno: pei.turno,
                course,
                course_period: coursePeriod,
                paee: paee ? {
                  id: paee.id,
                  student
                } : undefined
              } : undefined
            } : undefined
          }
        };
      });

      setRais(enrichedRAIs);
    } catch (error: any) {
      console.error('Error fetching RAIs:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar RAIs",
        description: error.message
      });
      setRais([]);
    } finally {
      setLoading(false);
    }
  }, [peaIds.join(','), toast]);

  useEffect(() => {
    fetchRAIs();
  }, [fetchRAIs]);

  return {
    rais,
    loading,
    fetchRAIs
  };
};
