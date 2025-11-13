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
  console.log('📊 [useDashboardStats.fetchDashboardStats] ══════ INÍCIO ══════', {
    userId,
    timestamp: new Date().toISOString()
  });

  try {
    // PASSO 1: Buscar perfis do usuário (COM FALLBACK)
    console.log('🔍 [useDashboardStats] Buscando perfis do usuário...');
    const profilesStart = Date.now();
    
    // Query 1: Buscar profile_ids
    const { data: userProfilesData, error: profilesError } = await supabase
      .from('user_profiles')
      .select('profile_id')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (profilesError) {
      console.error('❌ [useDashboardStats] Erro ao buscar user_profiles:', profilesError);
      throw profilesError;
    }

    const profileIds = userProfilesData?.map((up: any) => up.profile_id) || [];
    console.log(`✅ [useDashboardStats] user_profiles obtidos em ${Date.now() - profilesStart}ms:`, profileIds.length);

    // ✅ PARTE 2: FALLBACK se não houver perfis
    if (profileIds.length === 0) {
      console.warn('⚠️ [useDashboardStats] NENHUM PERFIL ENCONTRADO - assumindo perfil "user"');
      return {
        totalPaees: 0,
        totalPeis: 0,
        totalPeas: 0,
        totalRais: 0,
        totalUsers: 0,
        totalCourses: 0,
        totalDisciplines: 0,
        dominantProfile: 'user' as const,
        isDocente: false
      };
    }

    // Query 2: Buscar profiles
    const { data: profilesData, error: profilesDataError } = await supabase
      .from('profiles')
      .select('id, name, group_id')
      .in('id', profileIds);

    if (profilesDataError) {
      console.error('❌ [useDashboardStats] Erro ao buscar profiles:', profilesDataError);
      throw profilesDataError;
    }

    console.log(`✅ [useDashboardStats] profiles obtidos em ${Date.now() - profilesStart}ms:`, profilesData?.length);

    // ✅ FALLBACK se profiles vazio
    if (!profilesData || profilesData.length === 0) {
      console.warn('⚠️ [useDashboardStats] Profiles vazios - assumindo perfil "user"');
      return {
        totalPaees: 0,
        totalPeis: 0,
        totalPeas: 0,
        totalRais: 0,
        totalUsers: 0,
        totalCourses: 0,
        totalDisciplines: 0,
        dominantProfile: 'user' as const,
        isDocente: false
      };
    }

    // Query 3: Buscar groups
    const groupIds = profilesData?.map((p: any) => p.group_id).filter(Boolean) || [];
    const { data: groupsData, error: groupsError } = await supabase
      .from('groups')
      .select('id, name')
      .in('id', groupIds);

    if (groupsError) {
      console.error('❌ [useDashboardStats] Erro ao buscar groups:', groupsError);
      throw groupsError;
    }

    console.log(`✅ [useDashboardStats] groups obtidos em ${Date.now() - profilesStart}ms:`, groupsData?.length);

    // Montar estrutura final
    const userProfiles = profilesData?.map((profile: any) => ({
      profile: {
        id: profile.id,
        name: profile.name,
        group_id: profile.group_id,
        group: groupsData?.find((g: any) => g.id === profile.group_id)
      }
    })) || [];

    console.log(`✅ [useDashboardStats] Perfis montados em ${Date.now() - profilesStart}ms:`, {
      count: userProfiles.length,
      profiles: userProfiles.map((up: any) => up.profile?.name)
    });

    // PASSO 2: Determinar perfis do usuário
    const profileNames = userProfiles?.map((up: any) => up.profile?.name) || [];
    const isAdmin = profileNames.includes('Administradores');
    const isCLAI = profileNames.includes('CLAI');
    const isCoordenador = profileNames.includes('Coordenadores de Cursos');
    const isDocente = profileNames.includes('Professores');

    console.log('🎭 [useDashboardStats] Perfis detectados:', {
      isAdmin,
      isCLAI,
      isCoordenador,
      isDocente,
      profileNames
    });

    // PASSO 3: Determinar grupo (se aplicável)
    let groupId: string | null = null;
    let groupName: string | null = null;

    if (isAdmin || isCLAI) {
      const adminProfile = userProfiles?.find((up: any) => 
        up.profile?.name === 'Administradores' || up.profile?.name === 'CLAI'
      );
      groupId = adminProfile?.profile?.group_id || null;
      groupName = adminProfile?.profile?.group?.name || null;
      
      console.log('👑 [useDashboardStats] Perfil Admin/CLAI:', {
        groupId,
        groupName
      });
    } else if (isCoordenador) {
      const coordProfile = userProfiles?.find((up: any) => 
        up.profile?.name === 'Coordenadores de Cursos'
      );
      groupId = coordProfile?.profile?.group_id || null;
      groupName = coordProfile?.profile?.group?.name || null;
      
      console.log('📚 [useDashboardStats] Perfil Coordenador:', {
        groupId,
        groupName
      });
    }

    const dominantProfile = isAdmin ? 'admin' : isCLAI ? 'clai' : isCoordenador ? 'coordenador' : isDocente ? 'docente' : 'user';
    
    console.log('🏆 [useDashboardStats] Perfil dominante determinado:', dominantProfile);

    // PASSO 4: Executar lógica baseada no perfil (ORDEM CORRIGIDA)
    
    // ✅ BLOCO 1: ADMIN / CLAI (PRIORIDADE MÁXIMA)
    if (isAdmin || isCLAI) {
      console.log('🚀 [useDashboardStats] Executando bloco ADMIN/CLAI');
      const blockStart = Date.now();
      
      const isGlobalAdmin = groupName === 'Administração Geral';
      console.log('🌐 [useDashboardStats] É admin global?', isGlobalAdmin);
      
      try {
        const queryStart = Date.now();
        const [paeesData, peisData, peasData, raisData, usersData, coursesData, disciplinesData] = await Promise.all([
          // PAEEs query
          isGlobalAdmin 
            ? supabase.from('paees').select('*', { count: 'exact', head: true })
            : supabase.from('paees').select('*', { count: 'exact', head: true }).eq('group_id', groupId),
          
          // PEIs query
          isGlobalAdmin
            ? supabase.from('peis').select('*', { count: 'exact', head: true })
            : supabase.from('peis')
                .select('paee:paees!inner(group_id)', { count: 'exact', head: true })
                .eq('paee.group_id', groupId),
          
          // PEAs query
          isGlobalAdmin
            ? supabase.from('peas').select('*', { count: 'exact', head: true })
            : supabase.from('peas')
                .select('pei_discipline:pei_disciplines!inner(pei:peis!inner(paee:paees!inner(group_id)))', { count: 'exact', head: true })
                .eq('pei_discipline.pei.paee.group_id', groupId),
          
          // RAIs query
          isGlobalAdmin
            ? supabase.from('rais').select('*', { count: 'exact', head: true })
            : supabase.from('rais')
                .select('pea:peas!inner(pei_discipline:pei_disciplines!inner(pei:peis!inner(paee:paees!inner(group_id))))', { count: 'exact', head: true })
                .eq('pea.pei_discipline.pei.paee.group_id', groupId),
          
          // Outras queries
          supabase.from('users').select('*', { count: 'exact', head: true }),
          supabase.from('courses').select('*', { count: 'exact', head: true }).eq('active', true),
          supabase.from('disciplines').select('*', { count: 'exact', head: true }).eq('active', true)
        ]);
        
        console.log(`✅ [useDashboardStats] Queries Admin/CLAI concluídas em ${Date.now() - queryStart}ms:`, {
          paees: paeesData.count,
          peis: peisData.count,
          peas: peasData.count,
          rais: raisData.count,
          users: usersData.count,
          courses: coursesData.count,
          disciplines: disciplinesData.count
        });
        
        const result = {
          totalPaees: paeesData.count || 0,
          totalPeis: peisData.count || 0,
          totalPeas: peasData.count || 0,
          totalRais: raisData.count || 0,
          totalUsers: usersData.count || 0,
          totalCourses: coursesData.count || 0,
          totalDisciplines: disciplinesData.count || 0,
          dominantProfile: dominantProfile as 'admin' | 'clai' | 'coordenador' | 'docente' | 'user',
          isDocente
        };
        
        console.log(`🎯 [useDashboardStats] Bloco Admin/CLAI completo em ${Date.now() - blockStart}ms. Total: ${Date.now() - startTime}ms`);
        return result;
      } catch (error) {
        console.error('❌ [useDashboardStats] Erro no bloco Admin/CLAI:', error);
        // Retornar dados parciais em caso de erro
        return {
          totalPaees: 0,
          totalPeis: 0,
          totalPeas: 0,
          totalRais: 0,
          totalUsers: 0,
          totalCourses: 0,
          totalDisciplines: 0,
          dominantProfile: dominantProfile as 'admin' | 'clai' | 'coordenador' | 'docente' | 'user',
          isDocente
        };
      }
    }

    // ✅ BLOCO 2: COORDENADOR
    if (isCoordenador) {
      console.log('📚 [useDashboardStats] Executando bloco COORDENADOR');
      // TODO: Implementar lógica de coordenador quando necessário
      return {
        totalPaees: 0,
        totalPeis: 0,
        totalPeas: 0,
        totalRais: 0,
        totalUsers: 0,
        totalCourses: 0,
        totalDisciplines: 0,
        dominantProfile: dominantProfile as 'admin' | 'clai' | 'coordenador' | 'docente' | 'user'
      };
    }

    // ✅ BLOCO 3: DOCENTE
    if (isDocente) {
      console.log('👨‍🏫 [useDashboardStats] Executando bloco DOCENTE');
      // TODO: Implementar lógica de docente quando necessário
      return {
        totalPaees: 0,
        totalPeis: 0,
        totalPeas: 0,
        totalRais: 0,
        totalUsers: 0,
        totalCourses: 0,
        totalDisciplines: 0,
        dominantProfile: dominantProfile as 'admin' | 'clai' | 'coordenador' | 'docente' | 'user',
        isDocente: true
      };
    }

    // ✅ BLOCO 4: ESTUDANTE / RESPONSÁVEL (ÚLTIMO)
    console.log('👤 [useDashboardStats] Executando bloco ESTUDANTE/RESPONSÁVEL');
    const blockStart = Date.now();
    
    try {
      // Query 1: Buscar estudantes menores (se for responsável)
      const minorStart = Date.now();
      const { data: minorStudents, error: minorError } = await supabase
        .from('users')
        .select('id')
        .eq('responsible_id', userId);
      
      console.log(`✅ [useDashboardStats] Menores obtidos em ${Date.now() - minorStart}ms:`, {
        count: minorStudents?.length || 0,
        error: minorError
      });
      
      const studentIds = (minorStudents && minorStudents.length > 0) 
        ? minorStudents.map(s => s.id) 
        : [userId];
      
      console.log('👥 [useDashboardStats] IDs de estudantes:', studentIds);
      
      // Query 2: Buscar PAEEs (CORRIGIDO - query independente)
      const paeeStart = Date.now();
      const { count: paeeCount, error: paeeError } = await supabase
        .from('paees')
        .select('*', { count: 'exact', head: true })
        .in('student_id', studentIds);
      
      console.log(`✅ [useDashboardStats] PAEEs obtidos em ${Date.now() - paeeStart}ms:`, {
        count: paeeCount,
        error: paeeError
      });
      
      // Query 3: Buscar IDs dos PAEEs para depois buscar PEIs (CORRIGIDO)
      const paeeIdsStart = Date.now();
      const { data: paeeRecords, error: paeeIdsError } = await supabase
        .from('paees')
        .select('id')
        .in('student_id', studentIds);
      
      console.log(`✅ [useDashboardStats] IDs de PAEEs obtidos em ${Date.now() - paeeIdsStart}ms:`, {
        count: paeeRecords?.length || 0,
        error: paeeIdsError
      });
      
      const paeeIds = paeeRecords?.map(p => p.id) || [];
      
      // Query 4: Buscar PEIs (CORRIGIDO - query separada)
      let peiCount = 0;
      if (paeeIds.length > 0) {
        const peiStart = Date.now();
        const { data: peiData, error: peiError } = await supabase
          .from('peis')
          .select('id')
          .in('paee_id', paeeIds);
        
        console.log(`✅ [useDashboardStats] PEIs obtidos em ${Date.now() - peiStart}ms:`, {
          count: peiData?.length || 0,
          error: peiError
        });
        
        peiCount = peiData?.length || 0;
      } else {
        console.log('ℹ️ [useDashboardStats] Sem PAEEs, pulando busca de PEIs');
      }
      
      const result = {
        totalPaees: paeeCount || 0,
        totalPeis: peiCount,
        totalPeas: 0,
        totalRais: 0,
        totalUsers: 0,
        totalCourses: 0,
        totalDisciplines: 0,
        dominantProfile: 'user' as const
      };
      
      console.log(`🎯 [useDashboardStats] Bloco Estudante/Responsável completo em ${Date.now() - blockStart}ms. Total: ${Date.now() - startTime}ms`);
      return result;
    } catch (error) {
      console.error('❌ [useDashboardStats] Erro no bloco Estudante/Responsável:', error);
      return {
        totalPaees: 0,
        totalPeis: 0,
        totalPeas: 0,
        totalRais: 0,
        totalUsers: 0,
        totalCourses: 0,
        totalDisciplines: 0,
        dominantProfile: 'user' as const
      };
    }
  } catch (error) {
    console.error('❌ [useDashboardStats] Erro geral:', error);
    return {
      totalPaees: 0,
      totalPeis: 0,
      totalPeas: 0,
      totalRais: 0,
      totalUsers: 0,
      totalCourses: 0,
      totalDisciplines: 0,
      dominantProfile: 'user' as const
    };
  } finally {
    console.log(`⏱️ [useDashboardStats] ══════ FIM (${Date.now() - startTime}ms) ══════`);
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
