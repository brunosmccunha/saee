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
      if (!paeeId) {
        console.log('⚠️ [useLazyPAEEData] paeeId não fornecido');
        return;
      }

      try {
        console.log('🚀 [useLazyPAEEData] Iniciando carregamento para paeeId:', paeeId);
        
        // Query rápida: apenas PAEE + student + contagem de módulos
        console.log('📊 [useLazyPAEEData] Executando query principal do PAEE...');
        const { data: paeeData, error: paeeError } = await supabase
          .from('paees')
          .select(`
            *,
            student:users!paees_student_id_fkey(id, name, identifier, email, birth_date),
            paee_modules(module_number, completed)
          `)
          .eq('id', paeeId)
          .single();

        if (paeeError) {
          console.error('❌ [useLazyPAEEData] Erro completo na query principal:', {
            message: paeeError.message,
            details: paeeError.details,
            hint: paeeError.hint,
            code: paeeError.code
          });
          
          // Tentar query simplificada para diagnóstico
          console.log('🔍 [useLazyPAEEData] Tentando query simplificada...');
          const { data: simpleData, error: simpleError } = await supabase
            .from('paees')
            .select('*')
            .eq('id', paeeId)
            .single();
            
          if (simpleError) {
            console.error('❌ [useLazyPAEEData] Query simplificada também falhou:', simpleError);
          } else {
            console.log('✅ [useLazyPAEEData] Query simplificada funcionou! Problema está nos relacionamentos.');
          }
          
          throw paeeError;
        }
        
        console.log('✅ [useLazyPAEEData] PAEE carregado:', {
          paeeId: paeeData?.id,
          student: paeeData?.student?.name,
          modulesCount: paeeData?.paee_modules?.length || 0
        });

        // Buscar contagens EM PARALELO ao invés de sequencial
        console.log('📊 [useLazyPAEEData] Buscando contagens de PEIs...');
        const [
          { count: peisCount, error: peisCountError },
          { data: peiData, error: peiDataError },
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

        if (peisCountError) {
          console.error('❌ [useLazyPAEEData] Erro ao contar PEIs:', peisCountError);
          toast({
            variant: "destructive",
            title: "Erro ao carregar PEIs",
            description: `Falha na contagem de PEIs: ${peisCountError.message}`
          });
        }
        
        if (peiDataError) {
          console.error('❌ [useLazyPAEEData] Erro ao buscar disciplinas dos PEIs:', peiDataError);
          toast({
            variant: "destructive",
            title: "Erro ao carregar disciplinas",
            description: `Falha ao buscar disciplinas dos PEIs: ${peiDataError.message}`
          });
        }

        const disciplineIds = peiData?.flatMap(p => 
          p.pei_disciplines?.map((d: any) => d.id) || []
        ) || [];
        
        console.log('📋 [useLazyPAEEData] PEIs encontrados:', {
          peisCount: peisCount || 0,
          peiDataLength: peiData?.length || 0,
          disciplineIds: disciplineIds.length
        });

        let peasCount = 0;
        let raisCount = 0;

        if (disciplineIds.length > 0) {
          // Buscar contagens de PEAs e RAIs EM PARALELO
          console.log('📊 [useLazyPAEEData] Buscando contagens de PEAs para', disciplineIds.length, 'disciplinas...');
          const [
            { count: peasCountResult, error: peasCountError },
            { data: peaData, error: peaDataError }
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
          
          if (peasCountError) {
            console.error('❌ [useLazyPAEEData] Erro ao contar PEAs:', peasCountError);
            toast({
              variant: "destructive",
              title: "Erro ao carregar PEAs",
              description: `Falha na contagem de PEAs: ${peasCountError.message}`
            });
          }
          
          if (peaDataError) {
            console.error('❌ [useLazyPAEEData] Erro ao buscar IDs dos PEAs:', peaDataError);
            toast({
              variant: "destructive",
              title: "Erro ao carregar PEAs",
              description: `Falha ao buscar IDs dos PEAs: ${peaDataError.message}`
            });
          }
          
          peasCount = peasCountResult || 0;
          const peaIds = peaData?.map(p => p.id) || [];
          
          console.log('📋 [useLazyPAEEData] PEAs encontrados:', {
            peasCount,
            peaIdsLength: peaIds.length
          });

          if (peaIds.length > 0) {
            console.log('📊 [useLazyPAEEData] Buscando contagem de RAIs para', peaIds.length, 'PEAs...');
            
            const { count: raisCountResult, error: raisCountError, data: raisDebugData } = await supabase
              .from('rais')
              .select('*', { count: 'exact' })
              .in('pea_id', peaIds);
            
            if (raisCountError) {
              console.error('❌ [useLazyPAEEData] Erro ao contar RAIs:', raisCountError);
              toast({
                variant: "destructive",
                title: "Erro ao carregar RAIs",
                description: `Falha na contagem de RAIs: ${raisCountError.message}`
              });
            }
            
            console.log('📋 [useLazyPAEEData] RAIs encontrados:', {
              raisCount: raisCountResult,
              dataLength: raisDebugData?.length
            });
            
            raisCount = raisCountResult || 0;
          } else {
            console.log('ℹ️ [useLazyPAEEData] Nenhum PEA encontrado, RAIs count = 0');
          }
        } else {
          console.log('ℹ️ [useLazyPAEEData] Nenhuma disciplina encontrada, PEAs e RAIs count = 0');
        }

        console.log('✅ [useLazyPAEEData] Todos os dados carregados com sucesso:', {
          paeeId,
          peisCount: peisCount || 0,
          peasCount,
          raisCount,
          totalDocumentos: (peisCount || 0) + peasCount + raisCount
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
        console.error('❌ [useLazyPAEEData] ERRO CRÍTICO ao buscar dados do PAEE:', {
          paeeId,
          errorMessage: error.message,
          errorCode: error.code,
          errorDetails: error.details,
          errorHint: error.hint,
          fullError: error
        });
        toast({
          variant: "destructive",
          title: "Erro ao carregar dados do PAEE",
          description: `${error.message}${error.hint ? ` (Dica: ${error.hint})` : ''}`,
          duration: 10000
        });
        setData(prev => ({ ...prev, loading: false }));
      }
    };

    fetchInitialData();
  }, [paeeId, toast]);

  return data;
};
