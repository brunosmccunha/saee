
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useCourseDisciplines = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Buscar disciplinas de um semestre de curso
  const getCourseDisciplines = async (semesterId: string): Promise<string[]> => {
    try {
      const { data, error } = await supabase
        .from('course_disciplines')
        .select('discipline_id')
        .eq('course_semester_id', semesterId);

      if (error) throw error;
      
      return data?.map(item => item.discipline_id) || [];
    } catch (error: any) {
      console.error('Erro ao buscar disciplinas do curso:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar disciplinas",
        description: error.message,
      });
      return [];
    }
  };

  // Atualizar disciplinas de um semestre
  const updateCourseDisciplines = async (semesterId: string, disciplineIds: string[]): Promise<boolean> => {
    setLoading(true);
    try {
      // Primeiro, remover todas as associações existentes
      const { error: deleteError } = await supabase
        .from('course_disciplines')
        .delete()
        .eq('course_semester_id', semesterId);

      if (deleteError) throw deleteError;

      // Depois, inserir as novas associações
      if (disciplineIds.length > 0) {
        const insertData = disciplineIds.map(disciplineId => ({
          course_semester_id: semesterId,
          discipline_id: disciplineId
        }));

        const { error: insertError } = await supabase
          .from('course_disciplines')
          .insert(insertData);

        if (insertError) throw insertError;
      }

      toast({
        title: "Disciplinas atualizadas",
        description: "As disciplinas do curso foram atualizadas com sucesso",
      });

      return true;
    } catch (error: any) {
      console.error('Erro ao atualizar disciplinas do curso:', error);
      toast({
        variant: "destructive",
        title: "Erro ao atualizar disciplinas",
        description: error.message,
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Buscar semestres de uma disciplina
  const getDisciplineCourses = async (disciplineId: string) => {
    try {
      const { data, error } = await supabase
        .from('course_disciplines')
        .select(`
          course_semester:course_semesters(
            id,
            semester,
            course_year:course_years(
              year,
              course:courses(
                id,
                name,
                group:groups(id, name)
              )
            )
          )
        `)
        .eq('discipline_id', disciplineId);

      if (error) throw error;
      
      return data?.map(item => item.course_semester) || [];
    } catch (error: any) {
      console.error('Erro ao buscar cursos da disciplina:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar cursos",
        description: error.message,
      });
      return [];
    }
  };

  return {
    loading,
    getCourseDisciplines,
    updateCourseDisciplines,
    getDisciplineCourses
  };
};
