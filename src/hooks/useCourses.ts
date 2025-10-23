import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Course } from '@/types/courseTypes';
import { fetchCoursesData, createCourseData, updateCourseData, deleteCourseData, createCourseYear, createCourseSemester, copySemesterData, deleteCourseYear, deleteCourseSemester, toggleCourseYearStatus, toggleCourseSemesterStatus, checkDuplicateCourse } from '@/services/courseService';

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
      // Atualizar APENAS o campo active
      const { error } = await supabase
        .from('courses')
        .update({ active })
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: active ? "Curso ativado" : "Curso desativado",
        description: `Curso ${active ? 'ativado' : 'desativado'} com sucesso`,
      });
      
      await fetchCourses();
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

  const updateCourse = async (id: string, name: string, groupId: string | null, nivel: string | null, formacao: string | null, coordenadorId: string | null = null) => {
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
      
      const { success, error } = await updateCourseData({ 
        id, 
        name, 
        group_id: groupId,
        nivel,
        formacao,
        coordenador_id: coordenadorId
      });

      if (error) throw error;
      
      toast({
        title: "Curso atualizado",
        description: `Curso ${name} atualizado com sucesso`,
      });
      
      await fetchCourses();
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
      const { success, error } = await deleteCourseData(id);

      if (error) throw error;
      
      toast({
        title: "Curso excluído",
        description: "Curso excluído com sucesso",
      });
      
      await fetchCourses();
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

  const addYear = async (courseId: string, year: number) => {
    try {
      const { data, error } = await createCourseYear({ 
        course_id: courseId, 
        year,
        active: true 
      });

      if (error) throw error;
      
      toast({
        title: "Ano adicionado",
        description: `Ano ${year} adicionado com sucesso`,
      });
      
      await fetchCourses();
      return data;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao adicionar ano",
        description: error.message,
      });
      return null;
    }
  };

  const addSemester = async (courseYearId: string, semester: number, turno: string[] | null, copyFromPrevious: boolean = false, previousSemesterId?: string) => {
    try {
      const { data, error } = await createCourseSemester({ 
        course_year_id: courseYearId, 
        semester,
        turno,
        active: true 
      });

      if (error) throw error;

      // Se deve copiar do semestre anterior
      if (copyFromPrevious && previousSemesterId && data) {
        const { success: copySuccess, error: copyError } = await copySemesterData(previousSemesterId, data.id);
        
        if (copyError) {
          console.error('Erro ao copiar dados do semestre anterior:', copyError);
          toast({
            variant: "destructive",
            title: "Aviso",
            description: "Semestre criado, mas não foi possível copiar os dados do semestre anterior",
          });
        } else if (copySuccess) {
          toast({
            title: "Semestre adicionado",
            description: `Semestre ${semester} adicionado com disciplinas e docentes do semestre anterior`,
          });
        }
      } else {
        toast({
          title: "Semestre adicionado",
          description: `Semestre ${semester} adicionado com sucesso`,
        });
      }
      
      await fetchCourses();
      return data;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao adicionar semestre",
        description: error.message,
      });
      return null;
    }
  };

  const toggleYearStatus = async (id: string, active: boolean) => {
    try {
      const { success, error } = await toggleCourseYearStatus(id, active);

      if (error) throw error;
      
      toast({
        title: active ? "Ano ativado" : "Ano desativado",
        description: `Ano ${active ? 'ativado' : 'desativado'} com sucesso`,
      });
      
      await fetchCourses();
      return success;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao alterar status do ano",
        description: error.message,
      });
      return false;
    }
  };

  const removeYear = async (id: string) => {
    try {
      const { success, error } = await deleteCourseYear(id);

      if (error) throw error;
      
      toast({
        title: "Ano excluído",
        description: "Ano excluído com sucesso",
      });
      
      await fetchCourses();
      return success;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao excluir ano",
        description: error.message,
      });
      return false;
    }
  };

  const removeSemester = async (id: string) => {
    try {
      const { success, error } = await deleteCourseSemester(id);

      if (error) throw error;
      
      toast({
        title: "Semestre excluído",
        description: "Semestre excluído com sucesso",
      });
      
      await fetchCourses();
      return success;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao excluir semestre",
        description: error.message,
      });
      return false;
    }
  };

  const toggleSemesterStatus = async (id: string, active: boolean) => {
    try {
      const { success, error } = await toggleCourseSemesterStatus(id, active);

      if (error) throw error;
      
      toast({
        title: active ? "Semestre ativado" : "Semestre desativado",
        description: `Semestre ${active ? 'ativado' : 'desativado'} com sucesso`,
      });
      
      await fetchCourses();
      return success;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao alterar status do semestre",
        description: error.message,
      });
      return false;
    }
  };

  const canDeleteYear = async (yearId: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase
        .from('course_semesters')
        .select('id')
        .eq('course_year_id', yearId);
      
      if (error) throw error;
      return !data || data.length === 0;
    } catch (error) {
      console.error('Error checking if year can be deleted:', error);
      return false;
    }
  };

  const canDeleteSemester = async (semesterId: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase
        .from('course_disciplines')
        .select('id')
        .eq('course_semester_id', semesterId);
      
      if (error) throw error;
      return !data || data.length === 0;
    } catch (error) {
      console.error('Error checking if semester can be deleted:', error);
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
    addYear,
    addSemester,
    removeYear,
    removeSemester,
    toggleYearStatus,
    toggleSemesterStatus,
    canDeleteYear,
    canDeleteSemester,
    canDeleteDiscipline,
  };
};
