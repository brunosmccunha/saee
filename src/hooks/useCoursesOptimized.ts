import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Course } from '@/types/courseTypes';

// Versão otimizada que busca apenas dados essenciais dos cursos (sem nested data pesado)
const fetchCoursesLightData = async (): Promise<Course[]> => {
  const { data: courses, error } = await supabase
    .from('courses')
    .select(`
      *,
      group:groups(id, name),
      coordenador:users!courses_coordenador_id_fkey(id, name, email, identifier)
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
    periods: [] // Será carregado sob demanda quando necessário
  })) || [];
  
  return formattedCourses;
};

export const useCoursesOptimized = () => {
  const { data: courses = [], isLoading: loading } = useQuery({
    queryKey: ['courses-light'],
    queryFn: fetchCoursesLightData,
    staleTime: 5 * 60 * 1000, // Cache por 5 minutos
    gcTime: 30 * 60 * 1000, // Manter em cache por 30 minutos
    refetchOnWindowFocus: false,
  });

  return {
    courses,
    loading
  };
};
