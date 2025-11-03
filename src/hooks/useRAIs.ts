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

      // DEBUG: Verificar sessão
      const { data: { session } } = await supabase.auth.getSession();
      console.log('🔐 [useRAIs] Sessão:', {
        email: session?.user?.email,
        hasSession: !!session
      });

    const { data, error } = await supabase
      .from('rais')
      .select(`
        *,
        pea:peas(
          id,
          teacher:users!peas_teacher_id_fkey(id, name, email),
          pei_discipline:pei_disciplines(
            id,
            discipline:disciplines(id, name),
              pei:peis(
              id,
              paee:paees(
                student_id,
                student:users!paees_student_id_fkey(id, name)
              ),
              course_period:course_periods!peis_course_period_id_fkey(
                period_number,
                period_type,
                course:courses(name)
              )
            )
          )
        )
      `)
      .order('created_at', { ascending: false });

      // DEBUG: Logar resultado
      console.log('📊 [useRAIs] Resultado:', {
        count: data?.length || 0,
        hasError: !!error,
        errorMessage: error?.message
      });
      
      if (error) throw error;

      // Buscar vínculos de estudante para obter identifier correto
      if (data && data.length > 0) {
        const studentIds = data
          .map(rai => rai.pea?.pei_discipline?.pei?.paee?.student_id)
          .filter(Boolean);
        
        const { data: bonds } = await supabase
          .from('user_bonds')
          .select('user_id, identifier')
          .in('user_id', studentIds)
          .eq('type', 'Estudante')
          .eq('active', true);

        const bondsMap = new Map(bonds?.map(b => [b.user_id, b.identifier]) || []);
        const enrichedData = data.map(rai => {
          if (rai.pea?.pei_discipline?.pei?.paee) {
            return {
              ...rai,
              pea: {
                ...rai.pea,
                pei_discipline: {
                  ...rai.pea.pei_discipline,
                  pei: {
                    ...rai.pea.pei_discipline.pei,
                    paee: {
                      ...rai.pea.pei_discipline.pei.paee,
                      student: {
                        ...(rai.pea.pei_discipline.pei.paee.student as any),
                        identifier: bondsMap.get(rai.pea.pei_discipline.pei.paee.student_id) || '-'
                      }
                    }
                  }
                }
              }
            };
          }
          return rai;
        });

        setRais(enrichedData as any);
      } else {
        setRais([]);
      }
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
