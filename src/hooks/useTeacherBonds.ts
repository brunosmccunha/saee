import { supabase } from "@/integrations/supabase/client";
import { TeacherBondsData, TeacherBond } from "@/components/courses/TeacherBondsDialog";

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
        discipline:disciplines!user_disciplines_discipline_id_fkey(name)
      `)
      .eq('user_id', userId)
      .eq('active', true);

    if (bondsError) {
      console.error('Erro ao buscar vínculos:', bondsError);
      return null;
    }

    const bonds: TeacherBond[] = (allBonds || []).map(bond => ({
      discipline: (bond.discipline as any)?.name || 'Disciplina',
      turno: bond.turno,
      role: bond.role,
      userDisciplineId: bond.id,
    }));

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
