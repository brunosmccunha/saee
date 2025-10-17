
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Course, CourseFilters } from '@/types/courseTypes';
import { fetchCoursesData, createCourseData, updateCourseData, deleteCourseData } from '@/services/courseService';
import { useYears } from './useYears';

// Fix the re-export by using 'export type' instead of just 'export'
export type { Course } from '@/types/courseTypes';

export const useCourses = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<number | null>(null);
  const { toast } = useToast();
  const { getAvailableYears } = useYears();

  // Buscar todos os cursos ou filtrar por ano e semestre
  const fetchCourses = async () => {
    setLoading(true);
    try {
      const { courses, error } = await fetchCoursesData(selectedYear, selectedSemester);
      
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

  // Criar um novo curso
  const createCourse = async (name: string, year: number, semester: number, groupId: string | null) => {
    try {
      const { data, error } = await createCourseData({ 
        name, 
        year, 
        semester, 
        group_id: groupId,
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

  // Atualizar um curso
  const updateCourse = async (id: string, name: string, year: number, semester: number, groupId: string | null) => {
    try {
      const { success, error } = await updateCourseData({ 
        id, 
        name, 
        year, 
        semester, 
        group_id: groupId 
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

  // Excluir um curso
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

  // Filtrar cursos por ano e semestre
  const filterCourses = (year: number | null, semester: number | null) => {
    setSelectedYear(year);
    setSelectedSemester(semester);
  };

  // Carregar cursos quando o hook é usado pela primeira vez ou os filtros mudam
  useEffect(() => {
    fetchCourses();
  }, [selectedYear, selectedSemester]);

  return {
    courses,
    loading,
    selectedYear,
    selectedSemester,
    fetchCourses,
    createCourse,
    updateCourse,
    deleteCourse,
    filterCourses,
    getAvailableYears
  };
};
