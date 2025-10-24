import { supabase } from "@/integrations/supabase/client";

export interface TeacherBond {
  discipline: string;
  turno: string | null;
  role: string;
  userDisciplineId: string;
  courseContext: {
    courseName: string;
    nivel: string | null;
    formacao: string | null;
    periodNumber: number;
    periodType: 'year' | 'period';
  } | null;
}

export interface TeacherBondsData {
  teacherId: string;
  teacherName: string;
  bonds: TeacherBond[];
  hasPEAs: boolean;
  hasRAIs: boolean;
  canDelete: boolean;
}

export const fetchTeacherBonds = async (userDisciplineId: string): Promise<TeacherBondsData | null> => {
  try {
    // 1. Buscar informações do vínculo atual
    const { data: currentBond, error: currentError } = await supabase
      .from('user_disciplines')
      .select(`
        id,
        user_id,
        discipline_id,
        turno,
        role,
        user:users!user_disciplines_user_id_fkey(name),
        discipline:disciplines!user_disciplines_discipline_id_fkey(name)
      `)
      .eq('id', userDisciplineId)
      .single();

    if (currentError || !currentBond) {
      console.error('Erro ao buscar vínculo atual:', currentError);
      return null;
    }

    const userId = currentBond.user_id;
    const teacherName = (currentBond.user as any)?.name || 'Docente';

    // 2. Buscar todos os vínculos ativos do docente
    const { data: allBonds, error: bondsError } = await supabase
      .from('user_disciplines')
      .select(`
        id,
        turno,
        role,
        discipline_id,
        disciplines!inner(
          name,
          course_disciplines!inner(
            course_period_id,
            course_periods!inner(
              period_number,
              period_type,
              course_id,
              courses!inner(
                name,
                nivel,
                formacao
              )
            )
          )
        )
      `)
      .eq('user_id', userId)
      .eq('active', true);

    if (bondsError) {
      console.error('Erro ao buscar vínculos:', bondsError);
      return null;
    }

    const bonds: TeacherBond[] = (allBonds || []).map(bond => {
      const discipline = bond.disciplines;
      const courseDiscipline = discipline?.course_disciplines?.[0];
      const coursePeriod = courseDiscipline?.course_periods;
      const course = coursePeriod?.courses;

      return {
        discipline: discipline?.name || 'Disciplina',
        turno: bond.turno,
        role: bond.role,
        userDisciplineId: bond.id,
        courseContext: course ? {
          courseName: course.name,
          nivel: course.nivel,
          formacao: course.formacao,
          periodNumber: coursePeriod.period_number,
          periodType: coursePeriod.period_type as 'year' | 'period'
        } : null
      };
    });

    // 3. Verificar PEAs vinculados
    const { count: peasCount, error: peasError } = await supabase
      .from('peas')
      .select('id', { count: 'exact', head: true })
      .eq('teacher_id', userId);

    if (peasError) {
      console.error('Erro ao verificar PEAs:', peasError);
    }

    const hasPEAs = (peasCount || 0) > 0;

    // 4. Verificar RAIs vinculados
    const { count: raisCount, error: raisError } = await supabase
      .from('rais')
      .select('id, peas!inner(teacher_id)', { count: 'exact', head: true })
      .eq('peas.teacher_id', userId);

    if (raisError) {
      console.error('Erro ao verificar RAIs:', raisError);
    }

    const hasRAIs = (raisCount || 0) > 0;

    // 5. Determinar se pode deletar (não pode se tiver PEAs ou RAIs)
    const canDelete = !hasPEAs && !hasRAIs;

    return {
      teacherId: userId,
      teacherName,
      bonds,
      hasPEAs,
      hasRAIs,
      canDelete,
    };
  } catch (error) {
    console.error('Erro ao buscar vínculos do docente:', error);
    return null;
  }
};
