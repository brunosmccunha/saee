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
  totalChildren?: number; // NOVO: para Responsáveis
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
      totalChildren: 0,
      dominantProfile: 'user',
      isDocente: false
    };
  }

  try {
    // ✅ Usar RPC para obter tipo de usuário (evita acesso direto a users)
    const { data: profileData, error: profileError } = await supabase
      .rpc('get_own_user_profile_complete' as any)
      .maybeSingle();

    if (profileError) {
      console.error('❌ [useDashboardStats] Erro ao buscar perfil de usuário:', profileError);
    }

    const userType = (profileData as any)?.type;
    console.log('📊 [useDashboardStats] Tipo de usuário:', userType);

    // Escolher RPC baseado no tipo de usuário
    const rpcName = (userType === 'Responsável' || userType === 'Estudante')
      ? 'get_dashboard_stats_responsible'
      : 'get_dashboard_stats';

    console.log('🚀 [useDashboardStats] Chamando RPC:', rpcName);
    const rpcStart = Date.now();
    
    const { data, error } = await supabase.rpc(rpcName as any);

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
      totalChildren: result.totalChildren || 0, // NOVO
      dominantProfile: result.dominantProfile || 'user',
      isDocente: result.isDocente || false
    };

    const totalDuration = Date.now() - startTime;
    console.log(`✅ [useDashboardStats] ══════ SUCESSO ══════ Tempo total: ${totalDuration}ms`, stats);

    // Log de performance para queries lentas
    if (totalDuration > 1000) {
      console.warn(`⚠️ [useDashboardStats] Query lenta detectada: ${totalDuration}ms`);
      try {
        await supabase.rpc('log_performance', {
          p_operation: rpcName,
          p_duration_ms: totalDuration,
          p_metadata: { userId, userType }
        });
      } catch (logError) {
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
      totalChildren: 0,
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
