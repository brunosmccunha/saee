import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { PEA } from '@/types/peaTypes';

// ✅ FASE 2: Usar função SQL otimizada com todas as relações e filtros no backend
const fetchPEAsData = async (): Promise<PEA[]> => {
  const { data, error } = await supabase.rpc('get_peas_with_relations');

  if (error) throw error;
  if (!data || data.length === 0) return [];

  // Transformar dados para o formato esperado
  return data.map((pea: any) => ({
    ...pea,
    teacher: pea.teacher_id ? {
      id: pea.teacher_id,
      name: pea.teacher_name,
      email: pea.teacher_email
    } : null,
    pei_discipline: {
      id: pea.pei_discipline_id,
      discipline: pea.discipline_id ? {
        id: pea.discipline_id,
        name: pea.discipline_name
      } : null,
      pei: pea.pei_id ? {
        id: pea.pei_id,
        school_year: pea.school_year,
        school_semester: pea.school_semester,
        paee: {
          student_id: pea.student_id,
          student: pea.student_id ? {
            id: pea.student_id,
            name: pea.student_name,
            identifier: pea.student_identifier
          } : null
        }
      } : null
    }
  })) as any;
};

export const usePEAs = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: peas = [], isLoading: loading, error } = useQuery({
    queryKey: ['peas'],
    queryFn: fetchPEAsData,
    staleTime: 1 * 60 * 1000, // Reduzido para 1 minuto para forçar refetch
    gcTime: 30 * 60 * 1000, // Manter em cache por 30 minutos
    refetchOnWindowFocus: true, // Refetch ao focar na janela
    refetchOnMount: true, // CRÍTICO: Sempre refetch ao montar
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
