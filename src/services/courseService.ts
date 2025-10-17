
import { supabase } from '@/integrations/supabase/client';
import { Course, CreateCourseParams, UpdateCourseParams } from '@/types/courseTypes';

// Função para buscar cursos
export const fetchCoursesData = async (
  year: number | null = null, 
  semester: number | null = null
) => {
  try {
    let query = supabase
      .from('courses')
      .select('*, group:groups(id, name)')
      .order('year', { ascending: false })
      .order('semester');
    
    if (year) {
      query = query.eq('year', year);
    }
    
    if (semester) {
      query = query.eq('semester', semester);
    }
    
    const { data, error } = await query;

    if (error) throw error;
    
    // Transformar os dados para corresponder ao tipo Course
    const formattedCourses: Course[] = data?.map(item => {
      // Criar objeto do curso base
      const course: Course = {
        id: item.id,
        name: item.name,
        year: item.year,
        semester: item.semester,
        group_id: item.group_id,
        active: item.active ?? true,
        created_at: item.created_at,
        updated_at: item.updated_at,
        group: null // Padrão para null
      };
      
      // Configurar o grupo apenas se existir e não for um objeto de erro
      if (item.group && typeof item.group === 'object' && !('error' in item.group)) {
        course.group = {
          id: item.group.id,
          name: item.group.name
        };
      }
      
      return course;
    }) || [];
    
    return { courses: formattedCourses, error: null };
  } catch (error: any) {
    console.error('Erro ao buscar cursos:', error);
    return { courses: [], error };
  }
};

// Função para criar um novo curso
export const createCourseData = async (params: CreateCourseParams) => {
  try {
    console.log('Criando curso com dados:', params);
    
    const { data, error } = await supabase
      .from('courses')
      .insert([params])
      .select();

    if (error) {
      console.error('Erro do Supabase ao criar curso:', error);
      throw error;
    }
    
    return { data: data?.[0] || null, error: null };
  } catch (error: any) {
    console.error('Erro ao criar curso:', error);
    return { data: null, error };
  }
};

// Função para atualizar um curso
export const updateCourseData = async ({ id, ...params }: UpdateCourseParams) => {
  try {
    console.log('Atualizando curso com dados:', { id, ...params });
    
    const { error } = await supabase
      .from('courses')
      .update(params)
      .eq('id', id);

    if (error) {
      console.error('Erro do Supabase ao atualizar curso:', error);
      throw error;
    }
    
    return { success: true, error: null };
  } catch (error: any) {
    console.error('Erro ao atualizar curso:', error);
    return { success: false, error };
  }
};

// Função para excluir um curso
export const deleteCourseData = async (id: string) => {
  try {
    const { error } = await supabase
      .from('courses')
      .delete()
      .eq('id', id);

    if (error) throw error;
    
    return { success: true, error: null };
  } catch (error: any) {
    console.error('Erro ao excluir curso:', error);
    return { success: false, error };
  }
};
