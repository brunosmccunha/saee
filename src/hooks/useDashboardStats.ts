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
    
    const { data: peas } = await supabase
      .from('peas')
      .select('id')
      .eq('teacher_id', userId);
    
    const { data: rais } = await supabase
      .from('rais')
      .select('id, pea:peas!inner(teacher_id)')
      .eq('pea.teacher_id', userId);
    
    return {
      totalPaees: 0,
      totalPeis: 0,
      totalUsers: 0,
      totalCourses: 0,
      totalDisciplines: userDisciplines?.length || 0,
      userType
    };
  }

  // Coordenadores, CLAI e Admins veem todos os dados
  const [
    { count: paeeCount },
    { count: peiCount },
    { count: userCount },
    { count: courseCount },
    disciplinesResult
  ] = await Promise.all([
    supabase.from('paees').select('*', { count: 'exact', head: true }),
    supabase.from('peis').select('*', { count: 'exact', head: true }),
    supabase.from('users').select('*', { count: 'exact', head: true }),
    supabase.from('courses').select('*', { count: 'exact', head: true }).eq('active', true),
    supabase
      .from('course_disciplines')
      .select(`
        id,
        discipline:disciplines!inner(id, active),
        course_period:course_periods!inner(id, active)
      `)
      .eq('discipline.active', true)
      .eq('course_period.active', true)
  ]);

  // Remover duplicatas de disciplinas (uma disciplina pode estar em vários períodos)
  const uniqueDisciplineIds = new Set();
  if (disciplinesResult.data) {
    disciplinesResult.data.forEach((cd: any) => {
      if (cd.discipline?.id) {
        uniqueDisciplineIds.add(cd.discipline.id);
      }
    });
  }

  return {
    totalPaees: paeeCount || 0,
    totalPeis: peiCount || 0,
    totalUsers: userCount || 0,
    totalCourses: courseCount || 0,
    totalDisciplines: uniqueDisciplineIds.size,
    userType
  };
};

export const useDashboardStats = () => {
  const { user } = useAuth();
  
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-stats', user?.email],
    queryFn: () => fetchDashboardStats(user?.email),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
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
