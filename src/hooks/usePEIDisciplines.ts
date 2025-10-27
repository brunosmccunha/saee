import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface PEIDiscipline {
  id: string;
  pei_id: string;
  discipline_id: string;
  needs_adaptation: boolean;
  created_at: string;
  discipline: {
    id: string;
    name: string;
    teachers?: Array<{
      id: string;
      user_id: string;
      active: boolean;
      user: {
        id: string;
        name: string;
      };
    }>;
  };
  pea?: {
    id: string;
    status: string;
    teacher: {
      id: string;
      name: string;
      email: string;
    };
  };
}

export const usePEIDisciplines = (peiId?: string) => {
  const [disciplines, setDisciplines] = useState<PEIDiscipline[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  
  const fetchDisciplines = useCallback(async () => {
    if (!peiId) {
      setDisciplines([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data: peiDisciplinesData, error: disciplinesError } = await supabase
        .from('pei_disciplines')
        .select(`
          id,
          pei_id,
          discipline_id,
          needs_adaptation,
          created_at,
          discipline:disciplines(
            id, 
            name,
            teachers:user_disciplines(
              id,
              user_id,
              active,
              user:users(id, name)
            )
          )
        `)
        .eq('pei_id', peiId)
        .order('created_at', { ascending: true });
      
      if (disciplinesError) throw disciplinesError;

      // Buscar PEAs para essas disciplinas
      const disciplineIds = peiDisciplinesData?.map(d => d.id) || [];
      
      let peasData: any[] = [];
      if (disciplineIds.length > 0) {
        const { data: peasResult, error: peasError } = await supabase
          .from('peas')
          .select(`
            id,
            pei_discipline_id,
            status,
            teacher:users!peas_teacher_id_fkey(id, name, email)
          `)
          .in('pei_discipline_id', disciplineIds);
        
        if (peasError) throw peasError;
        peasData = peasResult || [];
      }

      // Mapear PEAs às disciplinas
      const enrichedData: PEIDiscipline[] = peiDisciplinesData?.map(discipline => {
        const pea = peasData.find(p => p.pei_discipline_id === discipline.id);
        return {
          ...discipline,
          pea: pea || undefined
        };
      }) || [];
      
      setDisciplines(enrichedData);
    } catch (error: any) {
      console.error('Error fetching PEI disciplines:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar disciplinas do PEI",
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  }, [peiId, toast]);
  
  useEffect(() => {
    fetchDisciplines();
  }, [fetchDisciplines]);
  
  return {
    disciplines,
    loading,
    fetchDisciplines
  };
};