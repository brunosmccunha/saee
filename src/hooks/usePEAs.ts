import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { PEA } from '@/types/peaTypes';

const fetchPEAsData = async (): Promise<PEA[]> => {
  // Buscar tipo de usuário e verificar se é admin de grupo
  const { data: { user } } = await supabase.auth.getUser();
  let studentFilter: string[] | null = null;
  
  if (user) {
    const { data: currentUser } = await supabase
      .from('users')
      .select('id, type')
      .eq('email', user.email)
      .single();

    // ✨ FASE 2: Verificar se é admin de grupo
    const { data: userProfiles } = await supabase
      .from('user_profiles')
      .select('profile_id, profiles(name, group_id)')
      .eq('user_id', currentUser?.id || '');

    const isGroupAdmin = userProfiles?.some(up => 
      up.profiles?.name === 'Administradores' || 
      up.profiles?.name === 'CLAI'
    );

    // Admin de grupo não precisa de filtro - vê todos do grupo via RLS
    if (isGroupAdmin) {
      studentFilter = null;
    } else if (currentUser?.type === 'Responsável') {
      const { data: minors } = await supabase
        .from('users')
        .select('id')
        .eq('responsible_id', currentUser.id);
      
      studentFilter = minors?.map(m => m.id) || [];
      
      if (studentFilter.length === 0) {
        return [];
      }
    } else if (currentUser?.type === 'Docente') {
      // Filtro para coordenadores (não admins)
      const { data: coordinatedCourses } = await supabase
        .from('courses')
        .select('id')
        .eq('coordenador_id', currentUser.id);
      
      if (coordinatedCourses && coordinatedCourses.length > 0) {
        const courseIds = coordinatedCourses.map(c => c.id);
        
        // Buscar student_ids via peis.course_id (direto)
        const { data: courseStudents } = await supabase
          .from('peis')
          .select('paee:paees(student_id)')
          .in('course_id', courseIds);
        
        studentFilter = courseStudents
          ?.map(cs => cs.paee?.student_id)
          .filter(Boolean) as string[] || [];
        
        if (studentFilter.length === 0) {
          return [];
        }
      }
    }
  }

  // 1. Buscar PEAs sem foreign key joins
  const { data: peasData, error } = await supabase
    .from('peas')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  if (!peasData || peasData.length === 0) return [];

  // 2. Buscar pei_disciplines
  const peiDisciplineIds = [...new Set(peasData.map(p => p.pei_discipline_id).filter(Boolean))];
  const { data: peiDisciplinesData } = await supabase
    .from('pei_disciplines')
    .select('id, pei_id, discipline_id')
    .in('id', peiDisciplineIds);

  // 3. Buscar disciplines, peis, paees em paralelo
  const disciplineIds = [...new Set((peiDisciplinesData || []).map(pd => pd.discipline_id).filter(Boolean))];
  const peiIds = [...new Set((peiDisciplinesData || []).map(pd => pd.pei_id).filter(Boolean))];

  const [disciplinesRes, peisRes] = await Promise.all([
    supabase.from('disciplines').select('id, name').in('id', disciplineIds),
    supabase.from('peis').select('id, school_year, school_semester, paee_id').in('id', peiIds)
  ]);

  // 4. Buscar paees
  const paeeIds = [...new Set((peisRes.data || []).map(p => p.paee_id).filter(Boolean))];
  const { data: paeesData } = await supabase
    .from('paees')
    .select('id, student_id')
    .in('id', paeeIds);

  // 5. Buscar users (teachers e students)
  const teacherIds = [...new Set(peasData.map(p => p.teacher_id).filter(Boolean))];
  const studentIds = [...new Set((paeesData || []).map(pa => pa.student_id).filter(Boolean))];
  const allUserIds = [...new Set([...teacherIds, ...studentIds])];

  const { data: usersData } = await supabase
    .from('users')
    .select('id, name, email, identifier')
    .in('id', allUserIds);

  // 6. Criar maps para lookup
  const disciplinesMap = new Map((disciplinesRes.data || []).map(d => [d.id, d]));
  const peisMap = new Map((peisRes.data || []).map(p => [p.id, p]));
  const paeesMap = new Map((paeesData || []).map(pa => [pa.id, pa]));
  const usersMap = new Map((usersData || []).map(u => [u.id, u]));
  const peiDisciplinesMap = new Map((peiDisciplinesData || []).map(pd => [pd.id, pd]));

  // 7. Enriquecer PEAs
  const enrichedPeas = peasData.map(pea => {
    const peiDiscipline = peiDisciplinesMap.get(pea.pei_discipline_id);
    const discipline = peiDiscipline ? disciplinesMap.get(peiDiscipline.discipline_id) : null;
    const pei = peiDiscipline ? peisMap.get(peiDiscipline.pei_id) : null;
    const paee = pei ? paeesMap.get(pei.paee_id) : null;
    const student = paee ? usersMap.get(paee.student_id) : null;
    const teacher = usersMap.get(pea.teacher_id);

    return {
      ...pea,
      teacher: teacher ? { id: teacher.id, name: teacher.name, email: teacher.email } : null,
      pei_discipline: peiDiscipline ? {
        id: peiDiscipline.id,
        discipline: discipline ? { id: discipline.id, name: discipline.name } : null,
        pei: pei ? {
          id: pei.id,
          school_year: pei.school_year,
          school_semester: pei.school_semester,
          paee: paee ? {
            student_id: paee.student_id,
            student: student ? {
              id: student.id,
              name: student.name,
              identifier: student.identifier
            } : null
          } : null
        } : null
      } : null
    };
  });

  // Filtrar por responsável se necessário
  let filteredData = enrichedPeas;
  if (studentFilter && filteredData.length > 0) {
    filteredData = filteredData.filter(pea => 
      pea.pei_discipline?.pei?.paee?.student_id &&
      studentFilter.includes(pea.pei_discipline.pei.paee.student_id)
    );
  }

  return filteredData as any;
};

export const usePEAs = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: peas = [], isLoading: loading, error } = useQuery({
    queryKey: ['peas'],
    queryFn: fetchPEAsData,
    staleTime: 5 * 60 * 1000, // Cache por 5 minutos
    gcTime: 30 * 60 * 1000, // Manter em cache por 30 minutos
    refetchOnWindowFocus: false,
  });

  // Mostrar toast de erro apenas quando o erro mudar
  useEffect(() => {
    if (error) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar PEAs",
        description: (error as Error).message
      });
    }
  }, [error, toast]);

  const fetchPEAs = () => {
    queryClient.invalidateQueries({ queryKey: ['peas'] });
  };

  return {
    peas,
    loading,
    fetchPEAs
  };
};
