import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useStudentsWithPAEE = (disciplineId: string) => {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudentsWithPAEE = async () => {
      if (!disciplineId) {
        setLoading(false);
        return;
      }

      try {
        // Buscar PAEEs ativos que têm o semestre vinculado a esta disciplina
        const { data, error } = await supabase
          .from('paees')
          .select(`
            id,
            status,
            student:users!paees_student_id_fkey(
              id,
              name,
              identifier
            ),
            peis!left(
              id,
              discipline_id,
              needs_pei,
              status,
              teacher_id
            )
          `)
          .eq('status', 'Ativo');
        
        if (error) throw error;

        // Nova estrutura: PAEEs não têm mais course_semester_id
        // Retornar todos os PAEEs ativos

        setStudents(data || []);
      } catch (error) {
        console.error('Erro ao buscar estudantes com PAEE:', error);
        setStudents([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchStudentsWithPAEE();
  }, [disciplineId]);
  
  return { students, loading };
};
