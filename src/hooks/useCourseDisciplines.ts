
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useCourseDisciplines = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Buscar disciplinas de um período de curso
  const getCourseDisciplines = async (periodId: string): Promise<string[]> => {
    try {
      const { data, error } = await supabase
        .from('course_disciplines')
        .select('discipline_id')
        .eq('course_period_id', periodId);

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

  // Atualizar disciplinas de um período
  const updateCourseDisciplines = async (periodId: string, disciplineIds: string[]): Promise<boolean> => {
    setLoading(true);
    try {
      // Primeiro, remover todas as associações existentes
      const { error: deleteError } = await supabase
        .from('course_disciplines')
        .delete()
        .eq('course_period_id', periodId);

      if (deleteError) throw deleteError;

      // Depois, inserir as novas associações
      if (disciplineIds.length > 0) {
        const insertData = disciplineIds.map(disciplineId => ({
          course_period_id: periodId,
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
          course_period:course_periods(
            id,
            period_number,
            period_type,
            course:courses(
              id,
              name,
              group:groups(id, name)
            )
          )
        `)
        .eq('discipline_id', disciplineId);

      if (error) throw error;
      
      return data?.map(item => item.course_period) || [];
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
      // 1. Validar entrada
      if (!courseId) {
        console.error('[useCourseDisciplines] courseId inválido');
        return null;
      }

      const { data, error } = await supabase
        .from('courses')
        .select(`
          id,
          name,
          active,
          periods:course_periods(
            id,
            period_number,
            period_type,
            active,
            disciplines:course_disciplines(
              id,
              active,
              discipline:disciplines(
                id,
                name,
                active,
                teachers:user_disciplines(
                  id,
                  role,
                  active,
                  turno,
                  user:users(id, name, email)
                )
              )
            )
          )
        `)
        .eq('id', courseId)
        .single();

      if (error) {
        console.error('[useCourseDisciplines] Erro na query:', error);
        throw error;
      }

      // 2. Validar estrutura retornada
      if (!data) {
        console.warn('[useCourseDisciplines] Dados vazios para courseId:', courseId);
        return null;
      }

      // 3. Garantir estrutura mínima
      if (!data.periods) {
        console.warn('[useCourseDisciplines] Curso sem períodos:', courseId);
        return { ...data, periods: [] };
      }

      return data;
    } catch (error) {
      console.error('[useCourseDisciplines] Erro crítico:', error);
      return null;
    }
  };

  // Calcular estatísticas a partir da hierarquia já carregada (evita query duplicada)
  const calculateStatsFromHierarchy = (hierarchy: any) => {
    if (!hierarchy || !hierarchy.periods) {
      return {
        totalPeriods: 0,
        totalDisciplines: 0,
        totalTeachers: 0,
        activePeriods: 0,
        activeDisciplines: 0,
        activeTeachers: 0,
        disciplinesWithoutTeachers: 0,
      };
    }

    let totalDisciplines = 0;
    let activeDisciplines = 0;
    let disciplinesWithoutTeachers = 0;

    const uniqueTeachers = new Set();
    const uniqueActiveTeachers = new Set(); // ✅ FIX: Set para professores ativos únicos

    hierarchy.periods.forEach((period: any) => {
      if (period.disciplines) {
        period.disciplines.forEach((cd: any) => {
          if (cd.discipline) {
            totalDisciplines++;
            if (cd.discipline.active) activeDisciplines++;

            if (cd.discipline.teachers && cd.discipline.teachers.length > 0) {
              cd.discipline.teachers.forEach((t: any) => {
                if (t.user) {
                  uniqueTeachers.add(t.user.id);
                  // ✅ FIX: Adicionar ao Set em vez de incrementar contador
                  if (cd.discipline.active && t.active) {
                    uniqueActiveTeachers.add(t.user.id);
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

    return {
      totalPeriods: hierarchy.periods.length,
      totalDisciplines,
      totalTeachers: uniqueTeachers.size, // ✅ Total de professores únicos
      activePeriods: hierarchy.periods.filter((p: any) => p.active).length,
      activeDisciplines,
      activeTeachers: uniqueActiveTeachers.size, // ✅ FIX: Professores ativos únicos
      disciplinesWithoutTeachers,
    };
  };

  // Alternar status de disciplina em um período
  const toggleDisciplineInPeriod = async (
    courseDisciplineId: string, 
    active: boolean
  ): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('course_disciplines')
        .update({ active })
        .eq('id', courseDisciplineId);

      if (error) throw error;

      toast({
        title: active ? "Disciplina ativada" : "Disciplina desativada",
        description: `A disciplina foi ${active ? 'ativada' : 'desativada'} neste período.`
      });

      return true;
    } catch (error: any) {
      console.error('Erro ao atualizar status da disciplina:', error);
      toast({
        variant: "destructive",
        title: "Erro ao atualizar status",
        description: error.message || "Não foi possível atualizar o status da disciplina."
      });
      return false;
    }
  };

  return {
    loading,
    getCourseDisciplines,
    updateCourseDisciplines,
    getDisciplineCourses,
    getFullCourseHierarchy,
    calculateStatsFromHierarchy,
    toggleDisciplineInPeriod,
  };
};
