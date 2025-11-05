import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

export interface DashboardStats {
  totalPaees: number;
  totalPeis: number;
  totalUsers: number;
  totalCourses: number;
  totalDisciplines: number;
  loading: boolean;
  userType?: string;
}

const fetchDashboardStats = async (userEmail?: string): Promise<Omit<DashboardStats, 'loading'>> => {
  // Buscar tipo de usuário
  let userType = 'staff';
  let userId: string | null = null;
  
  if (userEmail) {
    const { data: userData } = await supabase
      .from('users')
      .select('id, type')
      .eq('email', userEmail)
      .single();
    
    if (userData) {
      userType = userData.type;
      userId = userData.id;
    }
  }
  // Estudantes e Responsáveis veem apenas seus próprios dados
  if (userType === 'Estudante' || userType === 'Responsável') {
    const { count: paeeCount } = await supabase
      .from('paees')
      .select('*', { count: 'exact', head: true })
      .eq('student_id', userId);
    
    const { data: peiData } = await supabase
      .from('peis')
      .select('id, paee:paees!inner(student_id)')
      .eq('paee.student_id', userId);
    
    return {
      totalPaees: paeeCount || 0,
      totalPeis: peiData?.length || 0,
      totalUsers: 0,
      totalCourses: 0,
      totalDisciplines: 0,
      userType
    };
  }

  // Docentes veem estatísticas de suas disciplinas e PEAs/RAIs
  if (userType === 'Docente') {
    const { data: userDisciplines } = await supabase
      .from('user_disciplines')
      .select('discipline_id')
      .eq('user_id', userId)
      .eq('active', true);
    
    return {
      totalPaees: 0,
      totalPeis: 0,
      totalUsers: 0,
      totalCourses: 0,
      totalDisciplines: userDisciplines?.length || 0,
      userType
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
    totalUsers: usersData.count || 0,
    totalCourses: coursesData.count || 0,
    totalDisciplines: disciplinesData.count || 0,
    userType
  };
};

export const useDashboardStats = () => {
  const { user } = useAuth();
  
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-stats', user?.email],
    queryFn: () => fetchDashboardStats(user?.email),
    staleTime: 10 * 60 * 1000, // Cache por 10 minutos (aumentado)
    gcTime: 60 * 60 * 1000, // Manter em cache por 1 hora (aumentado)
    refetchOnWindowFocus: false,
    retry: 1, // Reduzir tentativas de retry
  });

  return {
    totalPaees: data?.totalPaees || 0,
    totalPeis: data?.totalPeis || 0,
    totalUsers: data?.totalUsers || 0,
    totalCourses: data?.totalCourses || 0,
    totalDisciplines: data?.totalDisciplines || 0,
    userType: data?.userType,
    loading: isLoading
  };
};
