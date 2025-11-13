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
  const { data: userProfiles } = await supabase
    .from('user_profiles')
    .select('profile:profiles(id, name, group_id, group:groups(name))')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  const profileNames = userProfiles?.map((up: any) => up.profile?.name) || [];
  const isAdmin = profileNames.includes('Administradores');
  const isCLAI = profileNames.includes('CLAI');
  const isCoordenador = profileNames.includes('Coordenadores de Cursos');
  const isDocente = profileNames.includes('Professores');

  let groupId: string | null = null;
  let groupName: string | null = null;

  if (isAdmin || isCLAI) {
    const adminProfile = userProfiles?.find((up: any) => 
      up.profile?.name === 'Administradores' || up.profile?.name === 'CLAI'
    );
    groupId = adminProfile?.profile?.group_id || null;
    groupName = adminProfile?.profile?.group?.name || null;
  } else if (isCoordenador) {
    const coordProfile = userProfiles?.find((up: any) => 
      up.profile?.name === 'Coordenadores de Cursos'
    );
    groupId = coordProfile?.profile?.group_id || null;
    groupName = coordProfile?.profile?.group?.name || null;
  }

  const dominantProfile = isAdmin ? 'admin' : isCLAI ? 'clai' : isCoordenador ? 'coordenador' : isDocente ? 'docente' : 'user';
  
  if (!isAdmin && !isCLAI && !isCoordenador && !isDocente) {
    const { data: minorStudents } = await supabase.from('users').select('id').eq('responsible_id', userId);
    const studentIds = (minorStudents && minorStudents.length > 0) ? minorStudents.map(s => s.id) : [userId];
    
    const { count: paeeCount } = await supabase.from('paees').select('*', { count: 'exact', head: true }).in('student_id', studentIds);
    const { data: peiData } = await supabase.from('peis').select('id').in('paee_id', await supabase.from('paees').select('id').in('student_id', studentIds).then(r => r.data?.map(p => p.id) || []));
    
    return { totalPaees: paeeCount || 0, totalPeis: peiData?.length || 0, totalPeas: 0, totalRais: 0, totalUsers: 0, totalCourses: 0, totalDisciplines: 0, dominantProfile: 'user' };
  }

  if (isAdmin || isCLAI) {
    const isGlobalAdmin = groupName === 'Administração Geral';
    const [paeesData, usersData, coursesData, disciplinesData] = await Promise.all([
      isGlobalAdmin ? supabase.from('paees').select('*', { count: 'exact', head: true }) : supabase.from('paees').select('*', { count: 'exact', head: true }).eq('group_id', groupId),
      supabase.from('users').select('*', { count: 'exact', head: true }),
      supabase.from('courses').select('*', { count: 'exact', head: true }).eq('active', true),
      supabase.from('disciplines').select('*', { count: 'exact', head: true }).eq('active', true)
    ]);
    return { totalPaees: paeesData.count || 0, totalPeis: 0, totalPeas: 0, totalRais: 0, totalUsers: usersData.count || 0, totalCourses: coursesData.count || 0, totalDisciplines: disciplinesData.count || 0, dominantProfile, isDocente };
  }

  return { totalPaees: 0, totalPeis: 0, totalPeas: 0, totalRais: 0, totalUsers: 0, totalCourses: 0, totalDisciplines: 0, dominantProfile: 'user' };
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
