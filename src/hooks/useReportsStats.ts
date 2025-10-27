import { useState, useEffect } from 'react';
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

export const useReportsStats = () => {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);

        // Fetch PAEEs
        const { data: paeesData } = await supabase
          .from('paees')
          .select('status');

        // Fetch PEIs
        const { data: peisData } = await supabase
          .from('peis')
          .select('status');

        // Fetch PEAs
        const { data: peasData } = await supabase
          .from('peas')
          .select('status');

        // Fetch RAIs
        const { data: raisData } = await supabase
          .from('rais')
          .select('status');

        // Fetch Deadlines
        const { data: deadlinesData } = await supabase
          .from('deadline_alerts')
          .select('prazo_vencimento, status');

        // Fetch Teachers with PEAs
        const { data: teachersData } = await supabase
          .from('users')
          .select(`
            name,
            peas:peas!peas_teacher_id_fkey(status)
          `)
          .eq('type', 'Docente');

        // Fetch Courses with PAEEs
        const { data: coursesData } = await supabase
          .from('courses')
          .select(`
            name,
            course_periods!inner(
              peis!inner(
                paee:paees(id)
              )
            )
          `);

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

        // Process top teachers
        const topTeachers = (teachersData || [])
          .map(teacher => ({
            name: teacher.name,
            totalPeas: teacher.peas?.length || 0,
            finalizados: teacher.peas?.filter((p: any) => p.status === 'Finalizado').length || 0
          }))
          .filter(t => t.totalPeas > 0)
          .sort((a, b) => b.totalPeas - a.totalPeas)
          .slice(0, 10);

        // Process top courses
        const coursesMap: Record<string, number> = {};
        (coursesData || []).forEach(course => {
          const paeeCount = new Set(
            course.course_periods?.flatMap((p: any) => 
              p.peis?.map((pei: any) => pei.paee?.id).filter(Boolean)
            ) || []
          ).size;
          if (paeeCount > 0) {
            coursesMap[course.name] = paeeCount;
          }
        });

        const topCourses = Object.entries(coursesMap)
          .map(([name, totalPaees]) => ({ name, totalPaees }))
          .sort((a, b) => b.totalPaees - a.totalPaees)
          .slice(0, 5);

        setStats({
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
        });
      } catch (error: any) {
        toast({
          variant: "destructive",
          title: "Erro ao carregar estatísticas",
          description: error.message
        });
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [toast]);

  return { stats, loading };
};
