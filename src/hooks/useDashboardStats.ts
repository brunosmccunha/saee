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
  userType?: string;
  dominantProfile?: 'admin' | 'clai' | 'coordenador' | 'docente' | 'user';
  isDocente?: boolean;
}

const fetchDashboardStats = async (userEmail?: string): Promise<Omit<DashboardStats, 'loading'>> => {
  console.log('📊 [useDashboardStats] INÍCIO fetchDashboardStats', {
    userEmail,
    timestamp: new Date().toISOString()
  });

  // Buscar tipo de usuário e perfis
  let userType = 'staff';
  let userId: string | null = null;
  
  if (userEmail) {
    console.log('🔍 [useDashboardStats] Buscando userData...');
    const { data: userData } = await supabase
      .from('users')
      .select('id, type')
      .eq('email', userEmail)
      .single();
    
    console.log('📦 [useDashboardStats] userData retornou:', userData);
    
    if (userData) {
      userType = userData.type;
      userId = userData.id;
    }
  }

  // Buscar perfis do usuário com ORDER BY para garantir consistência
  console.log('🔍 [useDashboardStats] Buscando userProfiles...');
  const { data: userProfiles } = await supabase
    .from('user_profiles')
    .select('profile:profiles(id, name, group_id, group:groups(name))')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  console.log('📦 [useDashboardStats] userProfiles retornou:', userProfiles);
  
  const profileNames = userProfiles?.map((up: any) => up.profile?.name) || [];

  // Determinar perfil dominante
  const isAdmin = profileNames.includes('Administradores');
  const isCLAI = profileNames.includes('CLAI');
  const isCoordenador = profileNames.includes('Coordenadores de Cursos');
  const isDocente = profileNames.includes('Professores') || userType === 'Docente';

  // Pegar grupo do perfil de maior privilégio
  let groupId: string | null = null;
  let groupName: string | null = null;

  if (isAdmin || isCLAI) {
    // Para admin/CLAI, buscar o perfil "Administradores" ou "CLAI"
    const adminProfile = userProfiles?.find((up: any) => 
      up.profile?.name === 'Administradores' || up.profile?.name === 'CLAI'
    );
    groupId = adminProfile?.profile?.group_id || null;
    groupName = adminProfile?.profile?.group?.name || null;
  } else if (isCoordenador) {
    // Para coordenador, buscar perfil de coordenador
    const coordProfile = userProfiles?.find((up: any) => 
      up.profile?.name === 'Coordenadores de Cursos'
    );
    groupId = coordProfile?.profile?.group_id || null;
    groupName = coordProfile?.profile?.group?.name || null;
  } else {
    // Para outros perfis, pegar o primeiro
    groupId = userProfiles?.[0]?.profile?.group_id || null;
    groupName = userProfiles?.[0]?.profile?.group?.name || null;
  }

  console.log('🔍 [useDashboardStats] Perfil detectado:', {
    userEmail,
    userId,
    isAdmin,
    isCLAI,
    isCoordenador,
    isDocente,
    groupId,
    groupName,
    profileNames
  });
  
  const dominantProfile = isAdmin ? 'admin' : 
                          isCLAI ? 'clai' : 
                          isCoordenador ? 'coordenador' : 
                          isDocente ? 'docente' : 'user';
  // Estudantes e Responsáveis veem dados dos estudantes vinculados
  if (userType === 'Estudante' || userType === 'Responsável') {
    console.log('👨‍🎓 [useDashboardStats] Fluxo Estudante/Responsável');
    let studentIds = [userId]; // Inclui próprio usuário
    
    // Para Responsável: buscar IDs dos estudantes menores vinculados
    if (userType === 'Responsável') {
      console.log('🔍 [useDashboardStats] Buscando estudantes menores...');
      const { data: minorStudents } = await supabase
        .from('users')
        .select('id')
        .eq('responsible_id', userId);
      
      console.log('📦 [useDashboardStats] Estudantes menores:', minorStudents);
      
      if (minorStudents && minorStudents.length > 0) {
        studentIds = minorStudents.map(s => s.id);
      }
    }
    
    // Buscar PAEEs dos estudantes (próprios ou menores)
    console.log('🔍 [useDashboardStats] Buscando PAEEs...');
    const { count: paeeCount } = await supabase
      .from('paees')
      .select('*', { count: 'exact', head: true })
      .in('student_id', studentIds);
    
    console.log('📦 [useDashboardStats] PAEEs count:', paeeCount);
    
    // Buscar PEIs dos estudantes
    const { data: peiData } = await supabase
      .from('peis')
      .select('id, paee:paees!inner(student_id)')
      .in('paee.student_id', studentIds);
    
    // Buscar PEAs dos estudantes
    const { data: peaData } = await supabase
      .from('peas')
      .select('id, pei_discipline:pei_disciplines!inner(pei:peis!inner(paee:paees!inner(student_id)))')
      .in('pei_discipline.pei.paee.student_id', studentIds);
    
    // Buscar RAIs dos estudantes
    const { data: raiData } = await supabase
      .from('rais')
      .select('id, pea:peas!inner(pei_discipline:pei_disciplines!inner(pei:peis!inner(paee:paees!inner(student_id))))')
      .in('pea.pei_discipline.pei.paee.student_id', studentIds);
    
    return {
      totalPaees: paeeCount || 0,
      totalPeis: peiData?.length || 0,
      totalPeas: peaData?.length || 0,
      totalRais: raiData?.length || 0,
      totalUsers: 0,
      totalCourses: 0,
      totalDisciplines: 0,
      userType,
      dominantProfile: 'user'
    };
  }

  // ADMIN ou CLAI: Ver tudo do grupo (ou tudo se for "Administração Geral")
  if (isAdmin || isCLAI) {
    const isGlobalAdmin = groupName === 'Administração Geral';
    
    const [paeesData, peisData, peasData, raisData, usersData, coursesData, disciplinesData] = await Promise.all([
      isGlobalAdmin 
        ? supabase.from('paees').select('*', { count: 'exact', head: true })
        : supabase.from('paees').select('*', { count: 'exact', head: true }).eq('group_id', groupId),
      isGlobalAdmin
        ? supabase.from('peis').select('*', { count: 'exact', head: true })
        : supabase.from('peis').select('id, paee:paees!inner(group_id)').eq('paee.group_id', groupId),
      isGlobalAdmin
        ? supabase.from('peas').select('*', { count: 'exact', head: true })
        : supabase.from('peas').select('id, pei_discipline:pei_disciplines!inner(pei:peis!inner(paee:paees!inner(group_id)))').eq('pei_discipline.pei.paee.group_id', groupId),
      isGlobalAdmin
        ? supabase.from('rais').select('*', { count: 'exact', head: true })
        : supabase.from('rais').select('id, pea:peas!inner(pei_discipline:pei_disciplines!inner(pei:peis!inner(paee:paees!inner(group_id))))').eq('pea.pei_discipline.pei.paee.group_id', groupId),
      supabase.from('users').select('*', { count: 'exact', head: true }),
      supabase.from('courses').select('*', { count: 'exact', head: true }).eq('active', true),
      supabase.from('disciplines').select('*', { count: 'exact', head: true }).eq('active', true)
    ]);

    return {
      totalPaees: paeesData.count || 0,
      totalPeis: peisData.count || peisData.data?.length || 0,
      totalPeas: peasData.count || peasData.data?.length || 0,
      totalRais: raisData.count || raisData.data?.length || 0,
      totalUsers: usersData.count || 0,
      totalCourses: coursesData.count || 0,
      totalDisciplines: disciplinesData.count || 0,
      userType,
      dominantProfile,
      isDocente
    };
  }

  // COORDENADOR: Ver dados do curso
  if (isCoordenador) {
    const { data: courses } = await supabase
      .from('courses')
      .select('id')
      .eq('coordenador_id', userId)
      .eq('active', true);

    const courseIds = courses?.map(c => c.id) || [];

    // Buscar PAEEs do curso (via peis)
    const { data: paeeData } = await supabase
      .from('peis')
      .select('paee_id, paee:paees!inner(id, student_id)')
      .in('course_id', courseIds);
    
    const paeeIds = [...new Set(paeeData?.map(p => p.paee_id).filter(Boolean))];

    // Buscar PEIs do curso
    const { data: peisData } = await supabase
      .from('peis')
      .select('id')
      .in('course_id', courseIds);

    // Buscar PEAs do curso
    const { data: peasData } = await supabase
      .from('peas')
      .select('id, pei_discipline:pei_disciplines!inner(pei:peis!inner(id, course_id))')
      .in('pei_discipline.pei.course_id', courseIds);

    // Buscar RAIs do curso (via PEAs)
    const peaIdsFromCourse = peasData?.map(p => p.id) || [];
    const { count: raiCount } = await supabase
      .from('rais')
      .select('*', { count: 'exact', head: true })
      .in('pea_id', peaIdsFromCourse);

    // Stats base do coordenador
    let coordStats = {
      paees: paeeIds.length,
      peis: peisData?.length || 0,
      peas: peasData?.length || 0,
      rais: raiCount || 0,
      courses: courseIds.length,
      disciplines: 0
    };

    // Se também é docente E TEM disciplinas, adicionar dados do docente
    if (isDocente) {
      const { data: userDisciplines } = await supabase
        .from('user_disciplines')
        .select('discipline_id')
        .eq('user_id', userId)
        .eq('active', true);

      const disciplineIds = userDisciplines?.map(ud => ud.discipline_id) || [];

      // Só buscar se tiver disciplinas
      if (disciplineIds.length > 0) {
        const [peiDisciplinesData, docentePeasData] = await Promise.all([
          supabase.from('pei_disciplines').select('pei_id, pei:peis!inner(paee:paees!inner(id))').in('discipline_id', disciplineIds),
          supabase.from('peas').select('id').eq('teacher_id', userId)
        ]);

        const docentePaeeIds = [...new Set(peiDisciplinesData.data?.map((pd: any) => pd.pei?.paee?.id).filter(Boolean))];
        const docentePeiIds = [...new Set(peiDisciplinesData.data?.map((pd: any) => pd.pei_id).filter(Boolean))];
        const docentePeaIds = docentePeasData.data?.map((p: any) => p.id) || [];

        const { count: docenteRaiCount } = await supabase
          .from('rais')
          .select('*', { count: 'exact', head: true })
          .in('pea_id', docentePeaIds);

        // Combinar stats (sem duplicar)
        const allPaeeIds = [...new Set([...paeeIds, ...docentePaeeIds])];
        const allPeiIds = [...new Set([...peisData?.map(p => p.id) || [], ...docentePeiIds])];
        const allPeaIds = [...new Set([...peaIdsFromCourse, ...docentePeaIds])];

        coordStats = {
          paees: allPaeeIds.length,
          peis: allPeiIds.length,
          peas: allPeaIds.length,
          rais: (raiCount || 0) + (docenteRaiCount || 0),
          courses: courseIds.length,
          disciplines: disciplineIds.length
        };
      }
    }

    return {
      totalPaees: coordStats.paees,
      totalPeis: coordStats.peis,
      totalPeas: coordStats.peas,
      totalRais: coordStats.rais,
      totalUsers: 0,
      totalCourses: coordStats.courses,
      totalDisciplines: coordStats.disciplines,
      userType,
      dominantProfile,
      isDocente
    };
  }

  // DOCENTE: Ver dados das suas disciplinas
  if (isDocente) {
    const { data: userDisciplines } = await supabase
      .from('user_disciplines')
      .select('discipline_id')
      .eq('user_id', userId)
      .eq('active', true);

    const disciplineIds = userDisciplines?.map(ud => ud.discipline_id) || [];

    const [peiDisciplinesData, peasData] = await Promise.all([
      supabase.from('pei_disciplines').select('pei_id, pei:peis!inner(paee:paees!inner(id))').in('discipline_id', disciplineIds),
      supabase.from('peas').select('id').eq('teacher_id', userId)
    ]);

    const paeeIds = [...new Set(peiDisciplinesData.data?.map((pd: any) => pd.pei?.paee?.id).filter(Boolean))];
    const peiIds = [...new Set(peiDisciplinesData.data?.map((pd: any) => pd.pei_id).filter(Boolean))];
    const peaIds = peasData.data?.map((p: any) => p.id) || [];

    const { count: raiCount } = await supabase
      .from('rais')
      .select('*', { count: 'exact', head: true })
      .in('pea_id', peaIds);

    return {
      totalPaees: paeeIds.length,
      totalPeis: peiIds.length,
      totalPeas: peasData.data?.length || 0,
      totalRais: raiCount || 0,
      totalUsers: 0,
      totalCourses: 0,
      totalDisciplines: disciplineIds.length,
      userType,
      dominantProfile,
      isDocente: true
    };
  }

  // OTIMIZADO: Usar count direto ao invés de buscar todos os registros
  const [paeesData, peisData, usersData, coursesData, disciplinesData] = await Promise.all([
    supabase.from('paees').select('*', { count: 'exact', head: true }),
    supabase.from('peis').select('*', { count: 'exact', head: true }),
    supabase.from('users').select('*', { count: 'exact', head: true }),
    supabase.from('courses').select('*', { count: 'exact', head: true }).eq('active', true),
    supabase.from('disciplines').select('*', { count: 'exact', head: true }).eq('active', true)
  ]);

  return {
    totalPaees: paeesData.count || 0,
    totalPeis: peisData.count || 0,
    totalPeas: 0,
    totalRais: 0,
    totalUsers: usersData.count || 0,
    totalCourses: coursesData.count || 0,
    totalDisciplines: disciplinesData.count || 0,
    userType,
    dominantProfile: 'user'
  };
};

export const useDashboardStats = () => {
  const { user } = useAuth();
  
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-stats', user?.email],
    queryFn: async () => {
      console.log('⏱️ [useDashboardStats] Query iniciada com timeout de 30s');
      
      // Timeout de 30 segundos
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Timeout ao buscar estatísticas do dashboard')), 30000);
      });
      
      const dataPromise = fetchDashboardStats(user?.email);
      
      try {
        const stats = await Promise.race([dataPromise, timeoutPromise]);
        console.log('✅ [useDashboardStats] Stats retornadas:', stats);
        return stats;
      } catch (error: any) {
        console.error('❌ [useDashboardStats] Erro ou timeout:', error);
        // Retornar dados vazios em caso de erro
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
    },
    enabled: !!user?.email,
    staleTime: 10 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  return {
    totalPaees: data?.totalPaees || 0,
    totalPeis: data?.totalPeis || 0,
    totalPeas: data?.totalPeas || 0,
    totalRais: data?.totalRais || 0,
    totalUsers: data?.totalUsers || 0,
    totalCourses: data?.totalCourses || 0,
    totalDisciplines: data?.totalDisciplines || 0,
    userType: data?.userType,
    dominantProfile: data?.dominantProfile,
    isDocente: data?.isDocente,
    loading: isLoading
  };
};
