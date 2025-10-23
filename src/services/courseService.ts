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
            turno,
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
        disciplines: period.disciplines?.map((cd: any) => ({
          ...cd.discipline,
          turno: cd.turno,
          teachers: cd.discipline.teachers || []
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

// Atualizar status de um ano
export const toggleCourseYearStatus = async (id: string, active: boolean) => {
  try {
    const { error } = await supabase
      .from('course_years')
      .update({ active })
      .eq('id', id);

    if (error) throw error;
    return { success: true, error: null };
  } catch (error: any) {
    console.error('Erro ao atualizar status do ano:', error);
    return { success: false, error };
  }
};

// Excluir um ano
export const deleteCourseYear = async (id: string) => {
  try {
    const { error } = await supabase
      .from('course_years')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return { success: true, error: null };
  } catch (error: any) {
    console.error('Erro ao excluir ano:', error);
    return { success: false, error };
  }
};

// Atualizar status de um semestre
export const toggleCourseSemesterStatus = async (id: string, active: boolean) => {
  try {
    const { error } = await supabase
      .from('course_semesters')
      .update({ active })
      .eq('id', id);

    if (error) throw error;
    return { success: true, error: null };
  } catch (error: any) {
    console.error('Erro ao atualizar status do semestre:', error);
    return { success: false, error };
  }
};

// Excluir um semestre
export const deleteCourseSemester = async (id: string) => {
  try {
    const { error } = await supabase
      .from('course_semesters')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return { success: true, error: null };
  } catch (error: any) {
    console.error('Erro ao excluir semestre:', error);
    return { success: false, error };
  }
};

// Criar um ano para um curso
export const createCourseYear = async (params: CreateYearParams) => {
  try {
    // Verificar se o ano já existe para este curso
    const { data: existingYear, error: checkError } = await supabase
      .from('course_years')
      .select('id, year')
      .eq('course_id', params.course_id)
      .eq('year', params.year)
      .maybeSingle();

    if (checkError) throw checkError;
    
    if (existingYear) {
      throw new Error(`O ano ${params.year} já está cadastrado para este curso`);
    }

    const { data, error } = await supabase
      .from('course_years')
      .insert([params])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Erro ao criar ano:', error);
    return { data: null, error };
  }
};

// Criar um semestre para um ano
export const createCourseSemester = async (params: CreateSemesterParams) => {
  try {
    // Verificar se o semestre já existe para este ano
    const { data: existingSemesters, error: checkError } = await supabase
      .from('course_semesters')
      .select('id, semester, turno')
      .eq('course_year_id', params.course_year_id)
      .eq('semester', params.semester);

    if (checkError) throw checkError;
    
    if (existingSemesters && existingSemesters.length > 0) {
      // Verificar se há conflito de turnos
      for (const existing of existingSemesters) {
        const existingTurnos = existing.turno || [];
        const newTurnos = params.turno || [];
        
        // Se houver overlap de turnos, é duplicação
        const hasOverlap = newTurnos.some((t: string) => existingTurnos.includes(t));
        
        if (hasOverlap) {
          const overlappingTurnos = newTurnos.filter((t: string) => existingTurnos.includes(t));
          throw new Error(
            `O ${params.semester}º Semestre já possui ${overlappingTurnos.length > 1 ? 'os turnos' : 'o turno'} ${overlappingTurnos.join(', ')} cadastrado${overlappingTurnos.length > 1 ? 's' : ''}`
          );
        }
      }
    }

    const { data, error } = await supabase
      .from('course_semesters')
      .insert([params])
      .select(`
        *,
        course_year:course_years(
          *,
          course:courses(*)
        )
      `)
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Erro ao criar semestre:', error);
    return { data: null, error };
  }
};

// Copiar disciplinas e docentes de um semestre para outro
export const copySemesterData = async (sourceSemesterId: string, targetSemesterId: string) => {
  try {
    // Buscar disciplinas do semestre origem
    const { data: sourceDisciplines, error: fetchError } = await supabase
      .from('course_disciplines')
      .select(`
        discipline_id,
        disciplines:discipline_id(
          id,
          name,
          description,
          group_id,
          active
        )
      `)
      .eq('course_semester_id', sourceSemesterId);

    if (fetchError) throw fetchError;
    if (!sourceDisciplines || sourceDisciplines.length === 0) {
      return { success: true, error: null };
    }

    // Para cada disciplina, copiar ela e seus docentes
    for (const item of sourceDisciplines) {
      const discipline = item.disciplines;
      if (!discipline) continue;

      // Criar disciplina nova (cópia)
      const { data: newDiscipline, error: createDisciplineError } = await supabase
        .from('disciplines')
        .insert([{
          name: discipline.name,
          description: discipline.description,
          group_id: discipline.group_id,
          active: discipline.active
        }])
        .select()
        .single();

      if (createDisciplineError) throw createDisciplineError;

      // Associar disciplina ao novo semestre
      const { error: linkError } = await supabase
        .from('course_disciplines')
        .insert([{
          course_semester_id: targetSemesterId,
          discipline_id: newDiscipline.id
        }]);

      if (linkError) throw linkError;

      // Copiar docentes
      const { data: teachers, error: teachersError } = await supabase
        .from('user_disciplines')
        .select('user_id, role, group_id')
        .eq('discipline_id', discipline.id);

      if (teachersError) throw teachersError;

      if (teachers && teachers.length > 0) {
        const teachersToInsert = teachers.map(t => ({
          discipline_id: newDiscipline.id,
          user_id: t.user_id,
          role: t.role,
          group_id: t.group_id
        }));

        const { error: insertTeachersError } = await supabase
          .from('user_disciplines')
          .insert(teachersToInsert);

        if (insertTeachersError) throw insertTeachersError;
      }
    }

    return { success: true, error: null };
  } catch (error: any) {
    console.error('Erro ao copiar dados do semestre:', error);
    return { success: false, error };
  }
};
