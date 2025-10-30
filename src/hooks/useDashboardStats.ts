import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface DashboardStats {
  totalPaees: number;
  totalPeis: number;
  totalUsers: number;
  totalCourses: number;
  totalDisciplines: number;
  loading: boolean;
}

const fetchDashboardStats = async (): Promise<Omit<DashboardStats, 'loading'>> => {
  const [
    { count: paeeCount },
    { count: peiCount },
    { count: userCount },
    { count: courseCount },
    disciplinesResult
  ] = await Promise.all([
    supabase.from('paees').select('*', { count: 'exact', head: true }),
    supabase.from('peis').select('*', { count: 'exact', head: true }),
    supabase.from('users').select('*', { count: 'exact', head: true }),
    supabase.from('courses').select('*', { count: 'exact', head: true }).eq('active', true),
    // Contar apenas disciplinas vinculadas a cursos ativos e períodos ativos
    supabase
      .from('course_disciplines')
      .select(`
        id,
        discipline:disciplines!inner(id, active),
        course_period:course_periods!inner(id, active)
      `)
      .eq('discipline.active', true)
      .eq('course_period.active', true)
  ]);

  // Remover duplicatas de disciplinas (uma disciplina pode estar em vários períodos)
  const uniqueDisciplineIds = new Set();
  if (disciplinesResult.data) {
    disciplinesResult.data.forEach((cd: any) => {
      if (cd.discipline?.id) {
        uniqueDisciplineIds.add(cd.discipline.id);
      }
    });
  }

  return {
    totalPaees: paeeCount || 0,
    totalPeis: peiCount || 0,
    totalUsers: userCount || 0,
    totalCourses: courseCount || 0,
    totalDisciplines: uniqueDisciplineIds.size,
  };
};

export const useDashboardStats = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: fetchDashboardStats,
    staleTime: 5 * 60 * 1000, // 5 minutos - dados ficam "fresh" por 5 min
    gcTime: 10 * 60 * 1000, // 10 minutos - cache fica na memória por 10 min
  });

  return {
    totalPaees: data?.totalPaees || 0,
    totalPeis: data?.totalPeis || 0,
    totalUsers: data?.totalUsers || 0,
    totalCourses: data?.totalCourses || 0,
    totalDisciplines: data?.totalDisciplines || 0,
    loading: isLoading
  };
};
