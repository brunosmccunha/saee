import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface PAEEBasicData {
  paee: any;
  loading: boolean;
  counts: {
    peis: number;
    peas: number;
    rais: number;
  };
}

export const useLazyPAEEData = (paeeId: string | undefined) => {
  const [data, setData] = useState<PAEEBasicData>({
    paee: null,
    loading: true,
    counts: { peis: 0, peas: 0, rais: 0 }
  });
  const { toast } = useToast();

  useEffect(() => {
    const fetchInitialData = async () => {
      if (!paeeId) return;

      try {
        console.log('🚀 Carregando dados básicos do PAEE:', paeeId);
        
        // Query rápida: apenas PAEE + student + contagem de módulos
        const { data: paeeData, error: paeeError } = await supabase
          .from('paees')
          .select(`
            *,
            student:users!paees_student_id_fkey(id, name, identifier, email, birth_date),
            paee_modules(module_number, completed)
          `)
          .eq('id', paeeId)
          .single();

        if (paeeError) throw paeeError;

        // Buscar contagens EM PARALELO ao invés de sequencial
        const [
          { count: peisCount },
          { data: peiData },
        ] = await Promise.all([
          supabase
            .from('peis')
            .select('*', { count: 'exact', head: true })
            .eq('paee_id', paeeId),
          supabase
            .from('peis')
            .select('pei_disciplines(id)')
            .eq('paee_id', paeeId)
        ]);

        const disciplineIds = peiData?.flatMap(p => 
          p.pei_disciplines?.map((d: any) => d.id) || []
        ) || [];

        let peasCount = 0;
        let raisCount = 0;

        if (disciplineIds.length > 0) {
          // Buscar contagens de PEAs e RAIs EM PARALELO
          const [
            { count: peasCountResult },
            { data: peaData }
          ] = await Promise.all([
            supabase
              .from('peas')
              .select('*', { count: 'exact', head: true })
              .in('pei_discipline_id', disciplineIds),
            supabase
              .from('peas')
              .select('id')
              .in('pei_discipline_id', disciplineIds)
          ]);
          
          peasCount = peasCountResult || 0;
          const peaIds = peaData?.map(p => p.id) || [];

        if (peaIds.length > 0) {
          console.log('🔍 [useLazyPAEEData] Buscando contagem de RAIs para PEA IDs:', peaIds);
          
          const { count: raisCountResult, error: raisCountError, data: raisDebugData } = await supabase
            .from('rais')
            .select('*', { count: 'exact' })
            .in('pea_id', peaIds);
          
          console.log('📊 [useLazyPAEEData] Resultado contagem RAIs:', {
            count: raisCountResult,
            error: raisCountError,
            dataLength: raisDebugData?.length,
            data: raisDebugData
          });
          
          raisCount = raisCountResult || 0;
        }
        }

        console.log('✅ Dados básicos carregados:', {
          paeeId,
          peisCount: peisCount || 0,
          peasCount,
          raisCount
        });

        setData({
          paee: paeeData,
          loading: false,
          counts: {
            peis: peisCount || 0,
            peas: peasCount,
            rais: raisCount
          }
        });

      } catch (error: any) {
        console.error('❌ Erro ao buscar dados básicos do PAEE:', error);
        toast({
          variant: "destructive",
          title: "Erro ao carregar dados",
          description: error.message
        });
        setData(prev => ({ ...prev, loading: false }));
      }
    };

    fetchInitialData();
  }, [paeeId, toast]);

  return data;
};
