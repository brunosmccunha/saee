import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Course } from '@/types/courseTypes';
import { fetchCoursesData, createCourseData, updateCourseData, deleteCourseData, createCoursePeriod, deleteCoursePeriod, toggleCoursePeriodStatus, checkDuplicateCourse, getPeriodType } from '@/services/courseService';

export type { Course } from '@/types/courseTypes';

export const useCourses = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const { courses, error } = await fetchCoursesData();
      
      if (error) throw error;
      
      setCourses(courses);
    } catch (error: any) {
      console.error('Erro ao buscar cursos:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar cursos",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const createCourse = async (name: string, groupId: string | null, nivel: string | null, formacao: string | null, coordenadorId: string | null = null, turnos: string[] | null = null) => {
    try {
      // Validação de duplicação
      const { isDuplicate, error: checkError } = await checkDuplicateCourse(
        name, 
        nivel, 
        formacao, 
        groupId
      );
      
      if (checkError) throw checkError;
      
      if (isDuplicate) {
        toast({
          variant: "destructive",
          title: "Curso já existe",
          description: `Já existe um curso "${name}" (${nivel} - ${formacao}) ${groupId ? 'neste grupo' : 'cadastrado'}. Verifique se o curso está visível na lista ou se você tem permissão para visualizá-lo.`,
        });
        return null;
      }
      
      const { data, error } = await createCourseData({ 
        name, 
        group_id: groupId,
        nivel,
        formacao,
        coordenador_id: coordenadorId,
        turnos,
        active: true
      });

      if (error) throw error;
      
      toast({
        title: "Curso criado",
        description: `Curso ${name} criado com sucesso`,
      });
      
      await fetchCourses();
      return data;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao criar curso",
        description: error.message,
      });
      return null;
    }
  };

  const toggleCourseStatus = async (id: string, active: boolean) => {
    try {
      // ✅ OTIMIZAÇÃO: Update otimista do estado local
      setCourses(prev => prev.map(c => c.id === id ? {...c, active} : c));
      
      // Atualizar APENAS o campo active no backend
      const { error } = await supabase
        .from('courses')
        .update({ active })
        .eq('id', id);

      if (error) {
        // Reverter otimização em caso de erro
        setCourses(prev => prev.map(c => c.id === id ? {...c, active: !active} : c));
        throw error;
      }
      
      toast({
        title: active ? "Curso ativado" : "Curso desativado",
        description: `Curso ${active ? 'ativado' : 'desativado'} com sucesso`,
      });
      
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao alterar status do curso",
        description: error.message,
      });
      return false;
    }
  };

  const updateCourse = async (id: string, name: string, groupId: string | null, nivel: string | null, formacao: string | null, coordenadorId: string | null = null, turnos: string[] | null = null) => {
    try {
      // Validação de duplicação (excluindo o próprio curso)
      const { isDuplicate, error: checkError } = await checkDuplicateCourse(
        name, 
        nivel, 
        formacao, 
        groupId,
        id
      );
      
      if (checkError) throw checkError;
      
      if (isDuplicate) {
        toast({
          variant: "destructive",
          title: "Curso já existe",
          description: `Já existe outro curso "${name}" (${nivel} - ${formacao}) ${groupId ? 'neste grupo' : 'cadastrado'}. Verifique se o curso está visível na lista.`,
        });
        return false;
      }
      
      // ✅ OTIMIZAÇÃO: Update otimista
      const oldCourse = courses.find(c => c.id === id);
      setCourses(prev => prev.map(c => 
        c.id === id 
          ? { ...c, name, group_id: groupId, nivel, formacao, coordenador_id: coordenadorId, turnos }
          : c
      ));
      
      const { success, error } = await updateCourseData({ 
        id, 
        name, 
        group_id: groupId,
        nivel,
        formacao,
        coordenador_id: coordenadorId,
        turnos
      });

      if (error) {
        // Reverter em caso de erro
        if (oldCourse) {
          setCourses(prev => prev.map(c => c.id === id ? oldCourse : c));
        }
        throw error;
      }
      
      toast({
        title: "Curso atualizado",
        description: `Curso ${name} atualizado com sucesso`,
      });
      
      return success;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao atualizar curso",
        description: error.message,
      });
      return false;
    }
  };

  const deleteCourse = async (id: string) => {
    try {
      // ✅ OTIMIZAÇÃO: Update otimista
      const oldCourses = [...courses];
      setCourses(prev => prev.filter(c => c.id !== id));
      
      const { success, error } = await deleteCourseData(id);

      if (error) {
        // Reverter em caso de erro
        setCourses(oldCourses);
        throw error;
      }
      
      toast({
        title: "Curso excluído",
        description: "Curso excluído com sucesso",
      });
      
      return success;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao excluir curso",
        description: error.message,
      });
      return false;
    }
  };

  const addPeriod = async (courseId: string, periodNumber: number, periodType: 'year' | 'period') => {
    try {
      const { data, error } = await createCoursePeriod({ 
        course_id: courseId, 
        period_number: periodNumber,
        period_type: periodType,
        active: true 
      });

      if (error) throw error;
      
      const label = periodType === 'year' ? 'Ano' : 'Período';
      toast({
        title: `${label} adicionado`,
        description: `${label} ${periodNumber} adicionado com sucesso`,
      });
      
      // ✅ OTIMIZAÇÃO: Recarregar apenas dados necessários
      const { courses: updatedCourses } = await fetchCoursesData();
      if (updatedCourses) {
        setCourses(updatedCourses);
      }
      
      return data;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao adicionar período",
        description: error.message,
      });
      return null;
    }
  };

  const togglePeriodStatus = async (id: string, active: boolean) => {
    try {
      // ✅ OTIMIZAÇÃO: Update otimista
      setCourses(prev => prev.map(course => ({
        ...course,
        periods: course.periods?.map(period =>
          period.id === id ? { ...period, active } : period
        )
      })));
      
      const { success, error } = await toggleCoursePeriodStatus(id, active);

      if (error) {
        // Reverter em caso de erro
        setCourses(prev => prev.map(course => ({
          ...course,
          periods: course.periods?.map(period =>
            period.id === id ? { ...period, active: !active } : period
          )
        })));
        throw error;
      }
      
      toast({
        title: active ? "Período ativado" : "Período desativado",
        description: `Período ${active ? 'ativado' : 'desativado'} com sucesso`,
      });
      
      return success;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao alterar status do período",
        description: error.message,
      });
      return false;
    }
  };

  const removePeriod = async (id: string) => {
    try {
      // ✅ OTIMIZAÇÃO: Update otimista
      const oldCourses = [...courses];
      setCourses(prev => prev.map(course => ({
        ...course,
        periods: course.periods?.filter(period => period.id !== id)
      })));
      
      const { success, error } = await deleteCoursePeriod(id);

      if (error) {
        // Reverter em caso de erro
        setCourses(oldCourses);
        throw error;
      }
      
      toast({
        title: "Período excluído",
        description: "Período excluído com sucesso",
      });
      
      return success;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao excluir período",
        description: error.message,
      });
      return false;
    }
  };

  const canDeletePeriod = async (periodId: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase
        .from('course_disciplines')
        .select('id')
        .eq('course_period_id', periodId);
      
      if (error) throw error;
      return !data || data.length === 0;
    } catch (error) {
      console.error('Error checking if period can be deleted:', error);
      return false;
    }
  };

  const canDeleteDiscipline = async (disciplineId: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase
        .from('user_disciplines')
        .select('id')
        .eq('discipline_id', disciplineId)
        .eq('active', true);
      
      if (error) throw error;
      return !data || data.length === 0;
    } catch (error) {
      console.error('Error checking if discipline can be deleted:', error);
      return false;
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  return {
    courses,
    loading,
    fetchCourses,
    createCourse,
    updateCourse,
    toggleCourseStatus,
    deleteCourse,
    addPeriod,
    removePeriod,
    togglePeriodStatus,
    canDeletePeriod,
    canDeleteDiscipline,
  };
};
