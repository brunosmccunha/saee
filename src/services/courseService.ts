import { supabase } from '@/integrations/supabase/client';
import { Course, CreateCourseParams, UpdateCourseParams, CreatePeriodParams, CoursePeriod } from '@/types/courseTypes';

export const getPeriodType = (nivel: string | null, formacao: string | null): 'year' | 'period' => {
  if (nivel === 'Técnico' && formacao === 'Técnico Integrado') {
    return 'year';
  }
  return 'period';
};

export const getMaxPeriods = (periodType: 'year' | 'period'): number => {
  return periodType === 'year' ? 4 : 10;
};

// Buscar todos os cursos com seus períodos e disciplinas
export const fetchCoursesData = async () => {
  try {
    const { data: courses, error } = await supabase
      .from('courses')
      .select(`
        *,
        group:groups(id, name),
        coordenador:users!courses_coordenador_id_fkey(id, name, email, identifier),
        periods:course_periods(
          *,
          disciplines:course_disciplines(
            discipline:disciplines(
              id,
              name,
              description,
              active,
              group_id,
              teachers:user_disciplines(
                id,
                user_id,
                role,
                active,
                turno,
                user:users(id, name, identifier)
              )
            )
          )
        )
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    
    const formattedCourses: Course[] = courses?.map(item => ({
      id: item.id,
      name: item.name,
      group_id: item.group_id,
      nivel: item.nivel || null,
      formacao: item.formacao || null,
      turnos: item.turnos || null,
      coordenador_id: item.coordenador_id || null,
      active: item.active ?? true,
      created_at: item.created_at,
      updated_at: item.updated_at,
      group: item.group && typeof item.group === 'object' && !('error' in item.group) 
        ? { id: item.group.id, name: item.group.name }
        : null,
      coordenador: item.coordenador && typeof item.coordenador === 'object' && !('error' in item.coordenador)
        ? { 
            id: item.coordenador.id, 
            name: item.coordenador.name, 
            email: item.coordenador.email,
            identifier: item.coordenador.identifier
          }
        : null,
      periods: item.periods?.map((period: any) => ({
        ...period,
        disciplines: period.disciplines
          ?.filter((cd: any) => cd.discipline !== null)
          .map((cd: any) => ({
            ...cd.discipline,
            teachers: cd.discipline?.teachers || []
          })) || []
      })) || []
    })) || [];
    
    return { courses: formattedCourses, error: null };
  } catch (error: any) {
    console.error('Erro ao buscar cursos:', error);
    return { courses: [], error };
  }
};

// Verificar se já existe um curso com os mesmos dados
export const checkDuplicateCourse = async (
  name: string, 
  nivel: string | null, 
  formacao: string | null, 
  groupId: string | null,
  excludeId?: string
) => {
  try {
    let query = supabase
      .from('courses')
      .select('id, name, nivel, formacao, group_id')
      .eq('name', name);
    
    // Tratar null values corretamente
    if (nivel) {
      query = query.eq('nivel', nivel);
    } else {
      query = query.is('nivel', null);
    }
    
    if (formacao) {
      query = query.eq('formacao', formacao);
    } else {
      query = query.is('formacao', null);
    }
    
    if (groupId) {
      query = query.eq('group_id', groupId);
    } else {
      query = query.is('group_id', null);
    }
    
    // Se estiver editando, excluir o próprio curso da busca
    if (excludeId) {
      query = query.neq('id', excludeId);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    return { 
      isDuplicate: data && data.length > 0, 
      existingCourse: data && data.length > 0 ? data[0] : null,
      error: null 
    };
  } catch (error: any) {
    console.error('Erro ao verificar duplicação:', error);
    return { isDuplicate: false, existingCourse: null, error };
  }
};

// Criar um novo curso
export const createCourseData = async (params: CreateCourseParams) => {
  try {
    const { data, error } = await supabase
      .from('courses')
      .insert([params])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Erro ao criar curso:', error);
    return { data: null, error };
  }
};

// Atualizar um curso
export const updateCourseData = async ({ id, ...params }: UpdateCourseParams) => {
  try {
    // Remove campos vazios para não sobrescrever com valores vazios
    const updateData = Object.fromEntries(
      Object.entries(params).filter(([_, value]) => value !== '' && value !== undefined)
    );
    
    const { error } = await supabase
      .from('courses')
      .update(updateData)
      .eq('id', id);

    if (error) throw error;
    return { success: true, error: null };
  } catch (error: any) {
    console.error('Erro ao atualizar curso:', error);
    return { success: false, error };
  }
};

// Excluir um curso
export const deleteCourseData = async (id: string) => {
  try {
    console.log('Tentando deletar curso:', id);
    const { error } = await supabase
      .from('courses')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Erro ao deletar curso:', error);
      throw error;
    }
    console.log('Curso deletado com sucesso');
    return { success: true, error: null };
  } catch (error: any) {
    console.error('Erro ao excluir curso:', error);
    return { success: false, error };
  }
};

// Atualizar status de um período
export const toggleCoursePeriodStatus = async (id: string, active: boolean) => {
  try {
    const { error } = await supabase
      .from('course_periods')
      .update({ active })
      .eq('id', id);

    if (error) throw error;
    return { success: true, error: null };
  } catch (error: any) {
    console.error('Erro ao atualizar status do período:', error);
    return { success: false, error };
  }
};

// Excluir um período
export const deleteCoursePeriod = async (id: string) => {
  try {
    const { error } = await supabase
      .from('course_periods')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return { success: true, error: null };
  } catch (error: any) {
    console.error('Erro ao excluir período:', error);
  return { success: false, error };
  }
};

// Alternar status de disciplina em um período específico
export const toggleCourseDisciplineStatus = async (
  courseDisciplineId: string, 
  active: boolean
): Promise<{ success: boolean; error: any | null }> => {
  try {
    const { error } = await supabase
      .from('course_disciplines')
      .update({ active })
      .eq('id', courseDisciplineId);

    if (error) throw error;
    return { success: true, error: null };
  } catch (error: any) {
    console.error('Erro ao atualizar status da disciplina no período:', error);
    return { success: false, error };
  }
};

// Verificar se disciplina pode ser removida (vs apenas desativada)
export const canRemoveCourseDiscipline = async (disciplineId: string, periodId: string) => {
  try {
    // Verificar se há PEI_disciplines vinculados a esta disciplina
    const { data: peiDisciplines, error: peiError } = await supabase
      .from('pei_disciplines')
      .select('id')
      .eq('discipline_id', disciplineId)
      .limit(1);

    if (peiError) throw peiError;

    return {
      canRemove: !peiDisciplines || peiDisciplines.length === 0,
      hasHistory: peiDisciplines && peiDisciplines.length > 0,
      error: null
    };
  } catch (error: any) {
    console.error('Erro ao verificar vínculos da disciplina:', error);
    return { canRemove: false, hasHistory: false, error };
  }
};

// Criar um período para um curso
export const createCoursePeriod = async (params: CreatePeriodParams) => {
  try {
    // Verificar se o período já existe para este curso
    const { data: existingPeriod, error: checkError } = await supabase
      .from('course_periods')
      .select('id, period_number')
      .eq('course_id', params.course_id)
      .eq('period_number', params.period_number)
      .maybeSingle();

    if (checkError) throw checkError;
    
    if (existingPeriod) {
      const label = params.period_type === 'year' ? 'ano' : 'período';
      throw new Error(`O ${params.period_number}º ${label} já está cadastrado para este curso`);
    }

    const { data, error } = await supabase
      .from('course_periods')
      .insert([params])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Erro ao criar período:', error);
    return { data: null, error };
  }
};
