import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface RAI {
  id: string;
  pea_id: string;
  status: string;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  prazo_conclusao?: string;
  pea?: {
    id: string;
    teacher?: {
      id: string;
      name: string;
      email: string;
    };
    pei_discipline?: {
      id: string;
      discipline?: {
        id: string;
        name: string;
      };
      pei?: {
        id: string;
        school_year: number;
        school_semester: string;
        turno?: string;
        course?: {
          id: string;
          name: string;
        };
        course_period?: {
          period_number: number;
          period_type: string;
        };
        paee?: {
          id: string;
          student?: {
            id: string;
            name: string;
            identifier?: string;
          };
        };
      };
    };
  };
}

export const useRAIsByPEAs = (peaIds: string[] = []) => {
  const [rais, setRais] = useState<RAI[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchRAIs = useCallback(async () => {
    // Se não há PEAs, não buscar nada
    if (!peaIds || peaIds.length === 0) {
      setRais([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // QUERY 1: Buscar RAIs básicos
      const { data: raisData, error: raisError } = await supabase
        .from('rais')
        .select('id, pea_id, status, created_at, updated_at, created_by, prazo_conclusao')
        .in('pea_id', peaIds);

      if (raisError) throw raisError;

      if (!raisData || raisData.length === 0) {
        setRais([]);
        return;
      }

      // QUERY 2: Buscar PEAs com teacher_id (mínimo necessário)
      const { data: peasData } = await supabase
        .from('peas')
        .select('id, teacher_id')
        .in('id', peaIds);

      // QUERY 3: Buscar apenas teachers (nomes)
      const teacherIds = peasData?.map(p => p.teacher_id).filter(Boolean) || [];
      let teachersMap: Record<string, any> = {};
      
      if (teacherIds.length > 0) {
        const { data: teachersData } = await supabase
          .from('users')
          .select('id, name, email')
          .in('id', teacherIds);
        
        teachersMap = (teachersData || []).reduce((acc, t) => {
          acc[t.id] = t;
          return acc;
        }, {} as Record<string, any>);
      }

      // Montar RAIs enriquecidos (estrutura mínima - dados detalhados vêm do usePEIs)
      const enrichedRAIs: RAI[] = raisData.map(rai => {
        const pea = peasData?.find(p => p.id === rai.pea_id);
        
        return {
          ...rai,
          pea: pea ? {
            id: pea.id,
            teacher: pea.teacher_id ? teachersMap[pea.teacher_id] : undefined
          } : undefined
        };
      });

      setRais(enrichedRAIs);
    } catch (error: any) {
      console.error('Error fetching RAIs:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar RAIs",
        description: error.message
      });
      setRais([]);
    } finally {
      setLoading(false);
    }
  }, [peaIds.join(','), toast]);

  useEffect(() => {
    fetchRAIs();
  }, [fetchRAIs]);

  return {
    rais,
    loading,
    fetchRAIs
  };
};
