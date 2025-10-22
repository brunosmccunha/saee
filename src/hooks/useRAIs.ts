import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { RAI } from '@/types/raiTypes';

export const useRAIs = () => {
  const [rais, setRais] = useState<RAI[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  
  const fetchRAIs = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('rais')
        .select(`
          *,
          pea:peas(
            id,
            teacher:users!peas_teacher_id_fkey(id, name, email),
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
            )
          )
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setRais(data as any || []);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar RAIs",
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const createRAI = useCallback(async (peaId: string) => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      const { data: userRecord } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user?.email)
        .single();

      const { data, error } = await supabase
        .from('rais')
        .insert({
          pea_id: peaId,
          created_by: userRecord?.id,
          status: 'Em elaboração'
        })
        .select()
        .single();
      
      if (error) throw error;
      
      toast({
        title: "RAI criado com sucesso",
        description: "Agora você pode preencher o RAI."
      });
      
      fetchRAIs();
      return data;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao criar RAI",
        description: error.message
      });
      return null;
    }
  }, [fetchRAIs, toast]);
  
  useEffect(() => {
    fetchRAIs();
  }, [fetchRAIs]);
  
  return {
    rais,
    loading,
    fetchRAIs,
    createRAI
  };
};
