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
        { count: disciplineCount }
      ] = await Promise.all([
        supabase.from('paees').select('*', { count: 'exact', head: true }),
        supabase.from('peis').select('*', { count: 'exact', head: true }),
        supabase.from('users').select('*', { count: 'exact', head: true }),
        supabase.from('courses').select('*', { count: 'exact', head: true }).eq('active', true),
        supabase.from('disciplines').select('*', { count: 'exact', head: true }).eq('active', true)
      ]);

      setStats({
        totalPaees: paeeCount || 0,
        totalPeis: peiCount || 0,
        totalUsers: userCount || 0,
        totalCourses: courseCount || 0,
        totalDisciplines: disciplineCount || 0,
        loading: false
      });
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
      setStats(prev => ({ ...prev, loading: false }));
    }
  };

  return stats;
};
