import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface StatusCount {
  status: string;
  count: number;
}

interface StatsData {
  paees: {
    total: number;
    byStatus: StatusCount[];
  };
  peis: {
    total: number;
    byStatus: StatusCount[];
  };
  peas: {
    total: number;
    byStatus: StatusCount[];
  };
  rais: {
    total: number;
    byStatus: StatusCount[];
  };
  deadlines: {
    overdue: number;
    upcoming: number;
    total: number;
  };
  topTeachers: Array<{
    name: string;
    totalPeas: number;
    finalizados: number;
  }>;
  topCourses: Array<{
    name: string;
    totalPaees: number;
  }>;
}

const fetchReportsStats = async (): Promise<StatsData> => {
  // Fetch all data in parallel with Promise.all for better performance
  const [
    { data: paeesData },
    { data: peisData },
    { data: peasData },
    { data: raisData },
    { data: deadlinesData },
    { data: teachersPeasData },
    { data: coursesPaeesData }
  ] = await Promise.all([
    supabase.from('paees').select('status'),
    supabase.from('peis').select('status'),
    supabase.from('peas').select('status'),
    // Usar RPC otimizada para RAIs - evita timeout devido a RLS complexas
    supabase.rpc('get_rais_stats'),
    supabase.from('deadline_alerts').select('prazo_vencimento, status'),
    supabase.from('peas').select('teacher_id, status'),
    supabase
      .from('peis')
      .select('paee_id, course:courses(name)')
      .not('course', 'is', null)
  ]);

  // Process statistics
  const countByStatus = (data: any[] | null) => {
    if (!data) return [];
    const counts: Record<string, number> = {};
    data.forEach(item => {
      counts[item.status] = (counts[item.status] || 0) + 1;
    });
    return Object.entries(counts).map(([status, count]) => ({ status, count }));
  };

  // Process deadlines
  const now = new Date();
  const deadlines = deadlinesData || [];
  const overdue = deadlines.filter(d => 
    new Date(d.prazo_vencimento) < now && d.status === 'pendente'
  ).length;
  const upcoming = deadlines.filter(d => {
    const diff = (new Date(d.prazo_vencimento).getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 7 && d.status === 'pendente';
  }).length;

  // Process top teachers (no cliente para melhor performance)
  const teachersPeasMap: Record<string, { total: number; finalizados: number }> = {};
  
  (teachersPeasData || []).forEach(pea => {
    if (!pea.teacher_id) return;
    
    if (!teachersPeasMap[pea.teacher_id]) {
      teachersPeasMap[pea.teacher_id] = { total: 0, finalizados: 0 };
    }
    
    teachersPeasMap[pea.teacher_id].total++;
    if (pea.status === 'Finalizado') {
      teachersPeasMap[pea.teacher_id].finalizados++;
    }
  });

  // Buscar nomes dos top 10 teachers (query separada, apenas os necessários)
  const topTeacherIds = Object.entries(teachersPeasMap)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 10)
    .map(([id]) => id);

  const { data: teachersInfo } = await supabase
    .from('users')
    .select('id, name')
    .in('id', topTeacherIds);

  const topTeachers = topTeacherIds
    .map(id => {
      const teacher = teachersInfo?.find(t => t.id === id);
      const stats = teachersPeasMap[id];
      return {
        name: teacher?.name || 'Desconhecido',
        totalPeas: stats.total,
        finalizados: stats.finalizados
      };
    })
    .filter(t => t.totalPeas > 0);

  // Process top courses (no cliente para melhor performance)
  const coursesMap: Record<string, Set<string>> = {};
  
  (coursesPaeesData || []).forEach(pei => {
    const courseName = pei.course?.name;
    if (!courseName || !pei.paee_id) return;
    
    if (!coursesMap[courseName]) {
      coursesMap[courseName] = new Set();
    }
    coursesMap[courseName].add(pei.paee_id);
  });

  const topCourses = Object.entries(coursesMap)
    .map(([name, paeeIds]) => ({
      name,
      totalPaees: paeeIds.size
    }))
    .sort((a, b) => b.totalPaees - a.totalPaees)
    .slice(0, 5);

  return {
    paees: {
      total: paeesData?.length || 0,
      byStatus: countByStatus(paeesData)
    },
    peis: {
      total: peisData?.length || 0,
      byStatus: countByStatus(peisData)
    },
    peas: {
      total: peasData?.length || 0,
      byStatus: countByStatus(peasData)
    },
    rais: {
      total: raisData?.length || 0,
      byStatus: countByStatus(raisData)
    },
    deadlines: {
      overdue,
      upcoming,
      total: deadlines.length
    },
    topTeachers,
    topCourses
  };
};

export const useReportsStats = () => {
  const { toast } = useToast();

  const { data: stats, isLoading: loading, error } = useQuery({
    queryKey: ['reports-stats'],
    queryFn: fetchReportsStats,
    staleTime: 3 * 60 * 1000, // 3 minutos - dados ficam "fresh" por 3 min
    gcTime: 10 * 60 * 1000, // 10 minutos - cache fica na memória por 10 min
  });

  // Show error toast if query fails
  if (error) {
    toast({
      variant: "destructive",
      title: "Erro ao carregar estatísticas",
      description: (error as Error).message
    });
  }

  return { stats: stats || null, loading };
};
