import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { PEA } from '@/types/peaTypes';

export const usePEAs = () => {
  const [peas, setPeas] = useState<PEA[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  
  const fetchPEAs = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('peas')
        .select(`
          *,
          pei_discipline:pei_disciplines(
            id,
            discipline:disciplines(id, name, code),
            pei:peis(
              id,
              paee:paees(
                student:users!paees_student_id_fkey(id, name, identifier)
              ),
              course_semester:course_semesters(
                semester,
                course_year:course_years(
                  year,
                  course:courses(name)
                )
              )
            )
          ),
          teacher:users!peas_teacher_id_fkey(id, name, email)
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setPeas(data || []);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar PEAs",
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);
  
  useEffect(() => {
    fetchPEAs();
  }, [fetchPEAs]);
  
  return {
    peas,
    loading,
    fetchPEAs
  };
};
