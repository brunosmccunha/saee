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

    console.log(`✅ [useDashboardStats] RPC concluído em ${Date.now() - rpcStart}ms. Resultado:`, data);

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

    console.log(`✅ [useDashboardStats] ══════ SUCESSO ══════ Tempo total: ${Date.now() - startTime}ms`, stats);

    return stats;
  } catch (error) {
    console.error(`❌ [useDashboardStats] Erro após ${Date.now() - startTime}ms:`, error);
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
