import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { PEA } from '@/types/peaTypes';

const fetchPEAsData = async (): Promise<PEA[]> => {
  // Buscar tipo de usuário e filtrar
  const { data: { user } } = await supabase.auth.getUser();
  let studentFilter: string[] | null = null;
  
  if (user) {
    const { data: currentUser } = await supabase
      .from('users')
      .select('id, type')
      .eq('email', user.email)
      .single();

    if (currentUser?.type === 'Responsável') {
      const { data: minors } = await supabase
        .from('users')
        .select('id')
        .eq('responsible_id', currentUser.id);
      
      studentFilter = minors?.map(m => m.id) || [];
      
      if (studentFilter.length === 0) {
        return [];
      }
    }
    
    // Filtro para coordenadores
    if (currentUser?.type === 'Docente') {
      // Buscar cursos que o usuário coordena
      const { data: coordinatedCourses } = await supabase
        .from('courses')
        .select('id')
        .eq('coordenador_id', currentUser.id);
      
      if (coordinatedCourses && coordinatedCourses.length > 0) {
        const courseIds = coordinatedCourses.map(c => c.id);
        
        // Buscar via paees → peis → courses (caminho correto)
        const { data: paeesList } = await supabase
          .from('paees')
          .select(`
            student_id,
            peis!inner(
              id,
              course_id
            )
          `)
          .in('peis.course_id', courseIds);
        
        const courseStudentIds = paeesList
          ?.map(p => p.student_id)
          .filter(Boolean) as string[] || [];
        
        studentFilter = courseStudentIds;
        
        if (studentFilter.length === 0) {
          return [];
        }
      }
    }
  }

  const { data, error } = await supabase
    .from('peas')
    .select(`
      *,
      pei_discipline:pei_disciplines(
        id,
        discipline:disciplines(id, name),
        pei:peis(
          id,
          school_year,
          school_semester,
          paee:paees(
            student_id,
            student:users!paees_student_id_fkey(id, name, identifier)
          )
        )
      ),
      teacher:users!peas_teacher_id_fkey(id, name, email)
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;

  // Filtrar por responsável se necessário
  let filteredData = data || [];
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
