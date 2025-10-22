import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { PEI } from '@/types/peiTypes';

export const usePEIs = (paeeId?: string) => {
  const [peis, setPeis] = useState<PEI[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  
  const fetchPEIs = useCallback(async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('peis')
        .select(`
          *,
          paee:paees(
            id,
            student:users!paees_student_id_fkey(id, name, identifier)
          ),
          course_semester:course_semesters(
            id,
            semester,
            course_year:course_years(
              id,
              year,
              course:courses(id, name)
            )
          )
        `)
        .order('created_at', { ascending: false });
      
      if (paeeId) {
        query = query.eq('paee_id', paeeId);
      }
      
      const { data, error } = await query;
      
      if (error) throw error;
      setPeis(data || []);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar PEIs",
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  }, [paeeId, toast]);
  
  const createPEI = useCallback(async (peiData: {
    paee_id: string;
    course_semester_id: string;
  }) => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      const { data: userRecord } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user?.email)
        .single();

      const { data, error } = await supabase
        .from('peis')
        .insert({
          ...peiData,
          coordinator_id: userRecord?.id,
          created_by: userRecord?.id,
          status: 'Em elaboração'
        })
        .select()
        .single();
      
      if (error) throw error;
      
      toast({
        title: "PEI criado com sucesso",
        description: "Agora você pode preencher os módulos do PEI."
      });
      
      fetchPEIs();
      return data;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao criar PEI",
        description: error.message
      });
      return null;
    }
  }, [fetchPEIs, toast]);
  
  const deletePEI = useCallback(async (peiId: string) => {
    try {
      const { error } = await supabase
        .from('peis')
        .delete()
        .eq('id', peiId);
      
      if (error) throw error;
      
      toast({
        title: "PEI deletado com sucesso"
      });
      
      fetchPEIs();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao deletar PEI",
        description: error.message
      });
      return false;
    }
  }, [fetchPEIs, toast]);
  
  useEffect(() => {
    fetchPEIs();
  }, [fetchPEIs]);
  
  return {
    peis,
    loading,
    fetchPEIs,
    createPEI,
    deletePEI
  };
};
