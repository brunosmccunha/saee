import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface DashboardStats {
  totalPaees: number;
  totalPeis: number;
  totalUsers: number;
  totalCourses: number;
  totalDisciplines: number;
  loading: boolean;
}

export const useDashboardStats = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalPaees: 0,
    totalPeis: 0,
    totalUsers: 0,
    totalCourses: 0,
    totalDisciplines: 0,
    loading: true
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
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
          `, { count: 'exact', head: true })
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

      setStats({
        totalPaees: paeeCount || 0,
        totalPeis: peiCount || 0,
        totalUsers: userCount || 0,
        totalCourses: courseCount || 0,
        totalDisciplines: uniqueDisciplineIds.size,
        loading: false
      });
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
      setStats(prev => ({ ...prev, loading: false }));
    }
  };

  return stats;
};
