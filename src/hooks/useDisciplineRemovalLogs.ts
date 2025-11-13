import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface DisciplineRemovalLog {
  id: string;
  removed_at: string;
  removed_by: string;
  removal_reason: string;
  pei_id: string;
  discipline_id: string;
  discipline_name: string;
  had_pea: boolean;
  pea_id?: string | null;
  pea_status?: string | null;
  pea_teacher_id?: string | null;
  pea_teacher_name?: string | null;
  pea_data?: any;
  had_rai: boolean;
  rai_id?: string | null;
  rai_status?: string | null;
  rai_data?: any;
  pei_school_year?: number | null;
  pei_school_semester?: string | null;
  pei_course_name?: string | null;
  student_id?: string | null;
  student_name?: string | null;
  student_identifier?: string | null;
  remover_name?: string | null;
  remover_email?: string | null;
}

export interface DisciplineRemovalFilters {
  startDate?: Date;
  endDate?: Date;
  peiId?: string;
  disciplineId?: string;
  removedBy?: string;
}

export const useDisciplineRemovalLogs = (filters: DisciplineRemovalFilters = {}) => {
  const { toast } = useToast();

  const { data: logs = [], isLoading, refetch } = useQuery({
    queryKey: ['discipline-removal-logs', filters],
    queryFn: async () => {
      let query = supabase
        .from('pei_discipline_removal_log')
        .select('*')
        .order('removed_at', { ascending: false });

      // Aplicar filtros
      if (filters.startDate) {
        query = query.gte('removed_at', filters.startDate.toISOString());
      }
      if (filters.endDate) {
        query = query.lte('removed_at', filters.endDate.toISOString());
      }
      if (filters.peiId) {
        query = query.eq('pei_id', filters.peiId);
      }
      if (filters.disciplineId) {
        query = query.eq('discipline_id', filters.disciplineId);
      }
      if (filters.removedBy) {
        query = query.eq('removed_by', filters.removedBy);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Erro ao buscar logs de remoção:', error);
        toast({
          variant: 'destructive',
          title: 'Erro ao carregar histórico',
          description: error.message
        });
        return [];
      }

      return data as DisciplineRemovalLog[];
    },
    staleTime: 30 * 1000, // 30 segundos
    refetchOnWindowFocus: true
  });

  // Estatísticas dos logs
  const stats = {
    total: logs.length,
    withPEA: logs.filter(l => l.had_pea).length,
    withRAI: logs.filter(l => l.had_rai).length,
    lastMonth: logs.filter(l => {
      const logDate = new Date(l.removed_at);
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      return logDate >= monthAgo;
    }).length
  };

  return {
    logs,
    loading: isLoading,
    refetch,
    stats
  };
};
