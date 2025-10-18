import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface PAEE {
  id: string;
  group_id: string;
  student_id: string;
  course_semester_id: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  student?: {
    id: string;
    name: string;
    identifier: string;
  };
  course_semester?: {
    id: string;
    semester: number;
    course_year: {
      year: number;
      course: {
        name: string;
      };
    };
  };
}

export const usePAEEs = () => {
  const [paees, setPaees] = useState<PAEE[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchPAEEs = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('paees')
        .select(`
          *,
          student:users!paees_student_id_fkey(id, name, identifier),
          course_semester:course_semesters(
            id,
            semester,
            course_year:course_years(
              year,
              course:courses(name)
            )
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setPaees(data || []);
    } catch (error) {
      console.error('Erro ao buscar PAEEs:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar os PAEEs.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const deletePAEE = async (id: string) => {
    try {
      const { error } = await supabase
        .from('paees')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: 'Sucesso',
        description: 'PAEE excluído com sucesso.',
      });

      fetchPAEEs();
      return true;
    } catch (error) {
      console.error('Erro ao excluir PAEE:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível excluir o PAEE.',
        variant: 'destructive',
      });
      return false;
    }
  };

  useEffect(() => {
    fetchPAEEs();
  }, []);

  return {
    paees,
    loading,
    fetchPAEEs,
    deletePAEE,
  };
};
