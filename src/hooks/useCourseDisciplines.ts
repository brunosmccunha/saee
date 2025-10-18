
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

  const getFullCourseHierarchy = async (courseId: string) => {
    try {
      const { data, error } = await supabase
        .from('courses')
        .select(`
          id,
          name,
          active,
          years:course_years(
            id,
            year,
            active,
            semesters:course_semesters(
              id,
              semester,
              turno,
              active,
              disciplines:course_disciplines(
                discipline:disciplines(
                  id,
                  name,
                  code,
                  active,
                  teachers:user_disciplines(
                    id,
                    role,
                    user:users(id, name, email)
                  )
                )
              )
            )
          )
        `)
        .eq('id', courseId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching course hierarchy:', error);
      return null;
    }
  };

  const getCourseStats = async (courseId: string) => {
    const hierarchy = await getFullCourseHierarchy(courseId);
    
    if (!hierarchy || !hierarchy.years) {
      return {
        totalYears: 0,
        totalSemesters: 0,
        totalDisciplines: 0,
        totalTeachers: 0,
        activeYears: 0,
        activeSemesters: 0,
        activeDisciplines: 0,
        activeTeachers: 0,
        disciplinesWithoutTeachers: 0,
      };
    }

    let totalSemesters = 0;
    let totalDisciplines = 0;
    let totalTeachers = 0;
    let activeSemesters = 0;
    let activeDisciplines = 0;
    let activeTeachers = 0;
    let disciplinesWithoutTeachers = 0;

    const uniqueTeachers = new Set();

    hierarchy.years.forEach((year: any) => {
      if (year.semesters) {
        totalSemesters += year.semesters.length;
        activeSemesters += year.semesters.filter((s: any) => s.active).length;

        year.semesters.forEach((semester: any) => {
          if (semester.disciplines) {
            semester.disciplines.forEach((cd: any) => {
              if (cd.discipline) {
                totalDisciplines++;
                if (cd.discipline.active) activeDisciplines++;

                if (cd.discipline.teachers && cd.discipline.teachers.length > 0) {
                  cd.discipline.teachers.forEach((t: any) => {
                    if (t.user) {
                      uniqueTeachers.add(t.user.id);
                      if (cd.discipline.active) {
                        activeTeachers++;
                      }
                    }
                  });
                } else {
                  disciplinesWithoutTeachers++;
                }
              }
            });
          }
        });
      }
    });

    totalTeachers = uniqueTeachers.size;

    return {
      totalYears: hierarchy.years.length,
      totalSemesters,
      totalDisciplines,
      totalTeachers,
      activeYears: hierarchy.years.filter((y: any) => y.active).length,
      activeSemesters,
      activeDisciplines,
      activeTeachers,
      disciplinesWithoutTeachers,
    };
  };

  return {
    loading,
    getCourseDisciplines,
    updateCourseDisciplines,
    getDisciplineCourses,
    getFullCourseHierarchy,
    getCourseStats,
  };
};
