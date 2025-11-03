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
      
      // Query 1: RAI Module data (dados do formulário) - SEM JOINs
      const { data: moduleData, error: moduleError } = await supabase
        .from('rai_modules')
        .select('id, rai_id, module_number, module_data, completed, last_updated_by, created_at, updated_at')
        .eq('rai_id', raiId)
        .eq('module_number', 1)
        .abortSignal(AbortSignal.timeout(30000))
        .maybeSingle();

      if (moduleError && moduleError.code !== 'PGRST116') throw moduleError;
      
      // Query 2: RAI básico (sem JOINs profundos) - apenas IDs - COM TIMEOUT
      const { data: raiData, error: raiError } = await supabase
        .from('rais')
        .select('id, status, prazo_conclusao, created_at, pea_id')
        .eq('id', raiId)
        .abortSignal(AbortSignal.timeout(30000))
        .maybeSingle();

      if (raiError && raiError.code !== 'PGRST116') throw raiError;
      
      if (!raiData) {
        setModule(null);
        return;
      }

      // Query 3: PEA básico (apenas IDs) - SEM JOINs
      const { data: peaData, error: peaError } = await supabase
        .from('peas')
        .select('id, pei_discipline_id, teacher_id')
        .eq('id', raiData.pea_id)
        .abortSignal(AbortSignal.timeout(30000))
        .maybeSingle();

      if (peaError && peaError.code !== 'PGRST116') throw peaError;
      
      if (!peaData) {
        setModule(null);
        return;
      }

      // Queries 4-7: EM PARALELO - buscar IDs necessários
      const [peiDiscResult, teacherResult, disciplineResult, peiResult] = await Promise.all([
        // Query 4: PEI Discipline (apenas IDs)
        supabase
          .from('pei_disciplines')
          .select('id, pei_id, discipline_id')
          .eq('id', peaData.pei_discipline_id)
          .abortSignal(AbortSignal.timeout(30000))
          .maybeSingle(),
        
        // Query 5: Teacher name
        supabase
          .from('users')
          .select('id, name, email')
          .eq('id', peaData.teacher_id)
          .abortSignal(AbortSignal.timeout(30000))
          .maybeSingle(),
        
        // Query 6: Discipline name (vai ser buscado depois)
        Promise.resolve({ data: null, error: null }),
        
        // Query 7: PEI data (vai ser buscado depois)
        Promise.resolve({ data: null, error: null })
      ]);

      const { data: peiDiscData, error: peiDiscError } = peiDiscResult;
      const { data: teacherData } = teacherResult;

      if (peiDiscError && peiDiscError.code !== 'PGRST116') throw peiDiscError;
      
      if (!peiDiscData) {
        setModule(null);
        return;
      }

      // Queries 8-11: EM PARALELO - buscar dados de exibição
      const [disciplineNameResult, peiDataResult, courseResult, paeeResult] = await Promise.all([
        // Query 8: Discipline name
        supabase
          .from('disciplines')
          .select('id, name')
          .eq('id', peiDiscData.discipline_id)
          .abortSignal(AbortSignal.timeout(30000))
          .maybeSingle(),
        
        // Query 9: PEI básico
        supabase
          .from('peis')
          .select('id, school_year, school_semester, turno, course_id, course_period_id, paee_id')
          .eq('id', peiDiscData.pei_id)
          .abortSignal(AbortSignal.timeout(30000))
          .maybeSingle(),
        
        // Query 10: Course (placeholder)
        Promise.resolve({ data: null, error: null }),
        
        // Query 11: PAEE (placeholder)
        Promise.resolve({ data: null, error: null })
      ]);

      const { data: disciplineData } = disciplineNameResult;
      const { data: peiData, error: peiError } = peiDataResult;

      if (peiError && peiError.code !== 'PGRST116') throw peiError;
      
      if (!peiData) {
        setModule(null);
        return;
      }

      // Queries 12-14: EM PARALELO - buscar course, course_period, paee, student
      const [courseFinalResult, periodResult, paeeFinalResult, studentResult] = await Promise.all([
        // Query 12: Course name
        supabase
          .from('courses')
          .select('id, name')
          .eq('id', peiData.course_id)
          .abortSignal(AbortSignal.timeout(30000))
          .maybeSingle(),
        
        // Query 13: Course period
        peiData.course_period_id
          ? supabase
              .from('course_periods')
              .select('id, period_number, period_type')
              .eq('id', peiData.course_period_id)
              .abortSignal(AbortSignal.timeout(30000))
              .maybeSingle()
          : Promise.resolve({ data: null, error: null }),
        
        // Query 14: PAEE
        supabase
          .from('paees')
          .select('id, student_id')
          .eq('id', peiData.paee_id)
          .abortSignal(AbortSignal.timeout(30000))
          .maybeSingle(),
        
        // Query 15: Student (placeholder)
        Promise.resolve({ data: null, error: null })
      ]);

      const { data: courseData } = courseFinalResult;
      const { data: periodData } = periodResult;
      const { data: paeeData, error: paeeError } = paeeFinalResult;

      if (paeeError && paeeError.code !== 'PGRST116') throw paeeError;
      
      if (!paeeData) {
        setModule(null);
        return;
      }

      // Query 16: Student final
      const { data: studentData, error: studentError } = await supabase
        .from('users')
        .select('id, name, identifier')
        .eq('id', paeeData.student_id)
        .abortSignal(AbortSignal.timeout(30000))
        .maybeSingle();

      if (studentError && studentError.code !== 'PGRST116') throw studentError;

      // Combinar manualmente os dados (sem nested JOINs)
      const enrichedModule = {
        ...moduleData,
        rai: {
          ...raiData,
          pea: {
            id: peaData.id,
            teacher: teacherData,
            pei_discipline: {
              id: peiDiscData.id,
              discipline: disciplineData,
              pei: {
                ...peiData,
                course: courseData,
                course_period: periodData,
                paee: {
                  id: paeeData.id,
                  student: studentData
                }
              }
            }
          }
        }
      };

      setModule(enrichedModule as any);
    } catch (error: any) {
      console.error('[useRAIModule] Erro ao carregar:', error);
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
      console.error('[useRAIModule] Erro ao salvar:', error);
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
