import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useReports = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchStudentCompleteReport = useCallback(async (paeeId: string) => {
    try {
      setLoading(true);
      
      // Buscar PAEE
      const { data: paeeData, error: paeeError } = await supabase
        .from('paees')
        .select(`
          *,
          student:users!paees_student_id_fkey(id, name, identifier),
          creator:users!paees_created_by_fkey(id, name, email)
        `)
        .eq('id', paeeId)
        .single();
      
      if (paeeError) throw paeeError;

      // Buscar PEIs do PAEE
      const { data: peisData, error: peisError } = await supabase
        .from('peis')
        .select(`
          *,
          creator:users!peis_created_by_fkey(id, name, email),
          course_period:course_periods!peis_course_period_id_fkey(
            period_number,
            period_type,
            course:courses(name)
          )
        `)
        .eq('paee_id', paeeId)
        .order('created_at', { ascending: false });
      
      if (peisError) throw peisError;

      // Para cada PEI, buscar disciplinas, PEAs e RAIs
      const enrichedPeis = await Promise.all(
        (peisData || []).map(async (pei) => {
          const { data: disciplines } = await supabase
            .from('pei_disciplines')
            .select(`
              *,
              discipline:disciplines(id, name),
              pea:peas(
                *,
                creator:users!peas_created_by_fkey(id, name, email),
                teacher:users!peas_teacher_id_fkey(id, name),
                rai:rais(
                  *,
                  creator:users!rais_created_by_fkey(id, name, email),
                  modules:rai_modules(*)
                )
              )
            `)
            .eq('pei_id', pei.id);
          
          return {
            ...pei,
            disciplines: disciplines || []
          };
        })
      );

      return {
        paee: paeeData,
        peis: enrichedPeis
      };
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao gerar relatório",
        description: error.message
      });
      return null;
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const fetchCourseReport = useCallback(async (courseId: string) => {
    try {
      setLoading(true);
      
      // Buscar o curso
      const { data: courseData, error: courseError } = await supabase
        .from('courses')
        .select('*')
        .eq('id', courseId)
        .single();
      
      if (courseError) throw courseError;

      // Buscar períodos do curso
      const { data: periodsData, error: periodsError } = await supabase
        .from('course_periods')
        .select('*')
        .eq('course_id', courseId);
      
      if (periodsError) throw periodsError;

      // Buscar PEIs pelo course_id diretamente
      const { data: peisData, error: peisError } = await supabase
        .from('peis')
        .select(`
          *,
          course_period_id,
          paee:paees(
            student:users!paees_student_id_fkey(id, name)
          )
        `)
        .eq('course_id', courseId);
      
      if (peisError) throw peisError;

      // Buscar identifiers dos estudantes de user_bonds
      if (peisData && peisData.length > 0) {
        const studentIds = [...new Set(peisData
          .map(pei => pei.paee?.student?.id)
          .filter(Boolean))];
        
        const { data: bondsData } = await supabase
          .from('user_bonds')
          .select('user_id, identifier')
          .in('user_id', studentIds)
          .eq('type', 'Estudante')
          .eq('active', true);
        
        // Criar mapa de identifier por user_id
        const identifierMap = new Map(
          (bondsData || []).map(bond => [bond.user_id, bond.identifier])
        );
        
        // Atribuir identifier aos estudantes
        peisData.forEach(pei => {
          if (pei.paee?.student) {
            const identifier = identifierMap.get(pei.paee.student.id);
            (pei.paee.student as any).identifier = identifier || 'N/A';
          }
        });
      }

      // Combinar dados
      const result = {
        ...courseData,
        course_periods: [
          // PEIs sem período específico (course_period_id = null)
          {
            id: 'sem-periodo',
            period_number: 0,
            period_type: 'geral',
            course_id: courseId,
            active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            peis: (peisData || []).filter(pei => !pei.course_period_id)
          },
          // Períodos regulares
          ...(periodsData || []).map(period => ({
            ...period,
            peis: (peisData || []).filter(pei => pei.course_period_id === period.id)
          }))
        ]
      };
      
      return result;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao gerar relatório",
        description: error.message
      });
      return null;
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const fetchDeadlinesReport = useCallback(async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('deadline_alerts')
        .select(`
          *,
          responsavel:users!deadline_alerts_responsavel_id_fkey(id, name, identifier)
        `)
        .order('prazo_vencimento', { ascending: true });
      
      if (error) throw error;
      return data;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao gerar relatório",
        description: error.message
      });
      return null;
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const fetchTeachersReport = useCallback(async () => {
    try {
      setLoading(true);
      
      // Buscar todos os docentes com seus PEAs
      const { data: teachers, error } = await supabase
        .from('users')
        .select(`
          id,
          name,
          identifier,
          email,
          peas:peas!peas_teacher_id_fkey(
            id,
            status,
            created_at,
            pei_discipline:pei_disciplines(
              discipline:disciplines(name)
            )
          )
        `)
        .eq('type', 'Docente');
      
      if (error) throw error;

      // Calcular estatísticas por docente
      const stats = (teachers || []).map(teacher => {
        const peas = teacher.peas || [];
        return {
          ...teacher,
          totalPeas: peas.length,
          peasFinalizados: peas.filter(p => p.status === 'Finalizado').length,
          peasEmElaboracao: peas.filter(p => p.status === 'Em elaboração').length,
          peasEmRevisao: peas.filter(p => p.status === 'Em revisão').length
        };
      });

      return stats;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao gerar relatório",
        description: error.message
      });
      return null;
    } finally {
      setLoading(false);
    }
  }, [toast]);

  return {
    loading,
    fetchStudentCompleteReport,
    fetchCourseReport,
    fetchDeadlinesReport,
    fetchTeachersReport
  };
};
