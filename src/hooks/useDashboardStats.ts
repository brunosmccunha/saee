import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

export interface DashboardStats {
  totalPaees: number;
  totalPeis: number;
  totalPeas: number;
  totalRais: number;
  totalUsers: number;
  totalCourses: number;
  totalDisciplines: number;
  loading: boolean;
  dominantProfile?: 'admin' | 'clai' | 'coordenador' | 'docente' | 'user';
  isDocente?: boolean;
}

const fetchDashboardStats = async (userId?: string): Promise<Omit<DashboardStats, 'loading'>> => {
  const startTime = Date.now();
  console.log('📊 [useDashboardStats] ══════ INÍCIO ══════', {
    userId,
    timestamp: new Date().toISOString()
  });

  if (!userId) {
    console.warn('⚠️ [useDashboardStats] userId não fornecido');
    return {
      totalPaees: 0,
      totalPeis: 0,
      totalPeas: 0,
      totalRais: 0,
      totalUsers: 0,
      totalCourses: 0,
      totalDisciplines: 0,
      dominantProfile: 'user',
      isDocente: false
    };
  }

  try {
    console.log('🚀 [useDashboardStats] Chamando get_dashboard_stats RPC...');
    const rpcStart = Date.now();
    
    const { data, error } = await supabase.rpc('get_dashboard_stats' as any);

    if (error) {
      console.error(`❌ [useDashboardStats] Erro no RPC após ${Date.now() - rpcStart}ms:`, error);
      throw error;
    }

    const duration = Date.now() - rpcStart;
    console.log(`✅ [useDashboardStats] RPC concluído em ${duration}ms. Resultado:`, data);

    // Parse do resultado JSON
    const result = typeof data === 'string' ? JSON.parse(data) : data;

    const stats = {
      totalPaees: result.totalPaees || 0,
      totalPeis: result.totalPeis || 0,
      totalPeas: result.totalPeas || 0,
      totalRais: result.totalRais || 0,
      totalUsers: result.totalUsers || 0,
      totalCourses: result.totalCourses || 0,
      totalDisciplines: result.totalDisciplines || 0,
      dominantProfile: result.dominantProfile || 'user',
      isDocente: result.isDocente || false
    };

    const totalDuration = Date.now() - startTime;
    console.log(`✅ [useDashboardStats] ══════ SUCESSO ══════ Tempo total: ${totalDuration}ms`, stats);

    // Log de performance para queries lentas
    if (totalDuration > 1000) {
      console.warn(`⚠️ [useDashboardStats] Query lenta detectada: ${totalDuration}ms`);
      // Log no banco se disponível
      try {
        await supabase.rpc('log_performance', {
          p_operation: 'get_dashboard_stats',
          p_duration_ms: totalDuration,
          p_metadata: { userId }
        });
      } catch (logError) {
        // Silenciar erro de log para não afetar a UX
        console.debug('Erro ao registrar log de performance:', logError);
      }
    }

    return stats;
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`❌ [useDashboardStats] Erro após ${duration}ms:`, error);
    return {
      totalPaees: 0,
      totalPeis: 0,
      totalPeas: 0,
      totalRais: 0,
      totalUsers: 0,
      totalCourses: 0,
      totalDisciplines: 0,
      dominantProfile: 'user',
      isDocente: false
    };
  }
};

export const useDashboardStats = () => {
  const { user } = useAuth();
  
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-stats', user?.id],
    queryFn: () => fetchDashboardStats(user?.id),
    enabled: !!user?.id,
    staleTime: 5 * 60 * 1000
  });

  return { ...(data || { totalPaees: 0, totalPeis: 0, totalPeas: 0, totalRais: 0, totalUsers: 0, totalCourses: 0, totalDisciplines: 0, dominantProfile: 'user' as const }), loading: isLoading };
};
