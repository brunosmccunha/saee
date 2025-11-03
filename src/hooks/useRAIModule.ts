import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { RAIModule, RAIModuleData } from '@/types/raiTypes';

export const useRAIModule = (raiId: string) => {
  const [module, setModule] = useState<RAIModule | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchModule = useCallback(async () => {
    if (!raiId) return;
    
    try {
      setLoading(true);
      
      // Query 1: Buscar módulo RAI com dados básicos
      const { data: moduleData, error: moduleError } = await supabase
        .from('rai_modules')
        .select('*, rai:rais!inner(id, status, prazo_conclusao, created_at, pea_id)')
        .eq('rai_id', raiId)
        .eq('module_number', 1)
        .maybeSingle();

      if (moduleError && moduleError.code !== 'PGRST116') throw moduleError;
      
      if (!moduleData) {
        setModule(null);
        return;
      }

      // Query 2: Buscar PEA básico (teacher + pei_discipline_id)
      const { data: peaData, error: peaError } = await supabase
        .from('peas')
        .select('id, pei_discipline_id, teacher:users!peas_teacher_id_fkey(id, name, email)')
        .eq('id', moduleData.rai.pea_id)
        .maybeSingle();

      if (peaError && peaError.code !== 'PGRST116') throw peaError;
      
      if (!peaData) {
        setModule(null);
        return;
      }

      // Queries 3 e 4: Executar em paralelo
      const [peiDisciplineResult, peiResult] = await Promise.all([
        // Query 3: PEI Discipline + Disciplina
        supabase
          .from('pei_disciplines')
          .select('id, pei_id, discipline:disciplines(id, name)')
          .eq('id', peaData.pei_discipline_id)
          .maybeSingle(),
        
        // Query 4: Buscar pei_id primeiro e depois PEI completo
        (async () => {
          const { data: tempPeiDisc } = await supabase
            .from('pei_disciplines')
            .select('pei_id')
            .eq('id', peaData.pei_discipline_id)
            .maybeSingle();
          
          if (!tempPeiDisc?.pei_id) return { data: null, error: null };
          
          return supabase
            .from('peis')
            .select(`
              id,
              school_year,
              school_semester,
              turno,
              course:courses(id, name),
              course_period:course_periods(period_number, period_type),
              paee:paees!inner(
                id,
                student:users!paees_student_id_fkey(id, name, identifier)
              )
            `)
            .eq('id', tempPeiDisc.pei_id)
            .maybeSingle();
        })()
      ]);

      const { data: peiDisciplineData, error: peiDisciplineError } = peiDisciplineResult;
      const { data: peiData, error: peiError } = peiResult;

      if (peiDisciplineError && peiDisciplineError.code !== 'PGRST116') throw peiDisciplineError;
      if (peiError && peiError.code !== 'PGRST116') throw peiError;

      // Combinar manualmente os dados
      const enrichedModule = {
        ...moduleData,
        rai: {
          ...moduleData.rai,
          pea: {
            ...peaData,
            pei_discipline: {
              ...peiDisciplineData,
              pei: peiData
            }
          }
        }
      };

      setModule(enrichedModule as any);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar módulo",
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  }, [raiId, toast]);

  const saveModule = useCallback(async (moduleData: RAIModuleData, completed: boolean = false) => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      const { data: userRecord } = await supabase
        .from('users')
        .select('id, name, email')
        .eq('email', userData.user?.email)
        .single();

      let enrichedModuleData = { ...moduleData };

      if (completed && userRecord) {
        const { data: raiData } = await supabase
          .from('rais')
          .select('pea_id')
          .eq('id', raiId)
          .single();

        const { data: peaData } = await supabase
          .from('peas')
          .select('pei_discipline_id')
          .eq('id', raiData?.pea_id)
          .single();

        const { data: disciplineData } = await supabase
          .from('pei_disciplines')
          .select('discipline_id')
          .eq('id', peaData?.pei_discipline_id)
          .single();

        const { data: userDisciplineData } = await supabase
          .from('user_disciplines')
          .select('role')
          .eq('user_id', userRecord?.id)
          .eq('discipline_id', disciplineData?.discipline_id)
          .maybeSingle();

        const existingSignatures = enrichedModuleData.assinaturas || [];
        
        const alreadySigned = existingSignatures.some(
          (sig: any) => sig.user_id === userRecord.id
        );

        if (!alreadySigned) {
          existingSignatures.push({
            user_id: userRecord.id,
            user_name: userRecord.name,
            user_email: userRecord.email,
            role: userDisciplineData?.role === 'substituto' ? 'docente_substituto' : 'docente_titular',
            signed_at: new Date().toISOString()
          });
        }

        enrichedModuleData = {
          ...moduleData,
          assinaturas: existingSignatures,
          data_conclusao: new Date().toISOString(),
          concluido_por: userRecord.name
        };
      }

      const { data, error } = await supabase
        .from('rai_modules')
        .upsert({
          rai_id: raiId,
          module_number: 1,
          module_data: enrichedModuleData as any,
          completed: completed,
          last_updated_by: userRecord?.id
        } as any, { onConflict: 'rai_id,module_number' })
        .select()
        .single();

      if (error) throw error;

      const { error: historyError } = await supabase
        .from('module_edit_history')
        .insert({
          module_type: 'rai',
          module_id: data.id,
          editor_id: userRecord?.id,
          fields_edited: {
            completed: completed,
            fields_count: Object.keys(moduleData).length,
            is_conclusion: completed
          }
        });

      if (historyError) {
        console.warn('Erro ao registrar histórico:', historyError);
      }

      toast({
        title: "Módulo salvo com sucesso"
      });

      fetchModule();
      return data;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao salvar módulo",
        description: error.message
      });
      return null;
    }
  }, [raiId, fetchModule, toast]);

  useEffect(() => {
    fetchModule();
  }, [fetchModule]);

  return {
    module,
    loading,
    fetchModule,
    saveModule
  };
};
