import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { RAI } from '@/types/raiTypes';

// ✅ FASE 3: Usar campos qualificados da nova função
const fetchRAIsData = async (): Promise<RAI[]> => {
  const { data, error } = await supabase.rpc('get_rais_with_relations');

  if (error) throw error;
  if (!data || data.length === 0) return [];

  // Transformar dados usando os campos qualificados
  return data.map((rai: any) => ({
    id: rai.rai_id,
    status: rai.rai_status,
    created_at: rai.rai_created_at,
    updated_at: rai.rai_updated_at,
    pea_id: rai.pea_id,
    periodicidade_avaliacao: rai.periodicidade_avaliacao,
    prazo_conclusao: rai.prazo_conclusao,
    dias_aviso_antecipado: rai.dias_aviso_antecipado,
    pea: rai.pea_id ? {
      id: rai.pea_id,
      teacher: rai.teacher_id ? {
        id: rai.teacher_id,
        name: rai.teacher_name,
        email: rai.teacher_email
      } : null,
      pei_discipline: {
        id: rai.pei_discipline_id,
        discipline: rai.discipline_id ? {
          id: rai.discipline_id,
          name: rai.discipline_name
        } : null,
        pei: rai.pei_id ? {
          id: rai.pei_id,
          school_year: rai.school_year,
          school_semester: rai.school_semester,
          paee: {
            student_id: rai.student_id,
            student: rai.student_id ? {
              id: rai.student_id,
              name: rai.student_name,
              identifier: rai.student_identifier
            } : null
          }
        } : null
      }
    } : null
  })) as any;
};

export const useRAIs = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: rais = [], isLoading: loading, error } = useQuery({
    queryKey: ['rais'],
    queryFn: fetchRAIsData,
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
        title: "Erro ao carregar RAIs",
        description: (error as Error).message
      });
    }
  }, [error, toast]);

  const fetchRAIs = () => {
    queryClient.invalidateQueries({ queryKey: ['rais'] });
  };

  const createRAI = useCallback(async (peaId: string) => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      const { data: userRecord } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user?.email)
        .single();

      // Buscar periodicidade do PEA para herdar
      const { data: peaData } = await supabase
        .from('peas')
        .select('periodicidade_avaliacao, dias_aviso_antecipado')
        .eq('id', peaId)
        .maybeSingle();

      const { data, error } = await supabase
        .from('rais')
        .insert({
          pea_id: peaId,
          created_by: userRecord?.id,
          status: 'Em elaboração',
          periodicidade_avaliacao: peaData?.periodicidade_avaliacao,
          dias_aviso_antecipado: peaData?.dias_aviso_antecipado || 7
        })
        .select()
        .single();
      
      if (error) throw error;
      
      toast({
        title: "RAI criado com sucesso",
        description: "Agora você pode preencher o RAI."
      });
      
      queryClient.invalidateQueries({ queryKey: ['rais'] });
      return data;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao criar RAI",
        description: error.message
      });
      return null;
    }
  }, [queryClient, toast]);
  
  return {
    rais,
    loading,
    fetchRAIs,
    createRAI
  };
};
