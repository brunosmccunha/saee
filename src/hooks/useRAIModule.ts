import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { RAIModule, RAIModuleData } from '@/types/raiTypes';

export const useRAIModule = (raiId: string) => {
  const [module, setModule] = useState<RAIModule | null>(null);
  const [raiBasicInfo, setRaiBasicInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const abortControllerRef = useRef<AbortController | null>(null);
  const isFetchingRef = useRef(false);

  const fetchModule = useCallback(async () => {
    if (!raiId) {
      setLoading(false);
      return;
    }

    // 1. PRIMEIRO: Verificar se já está fetching
    if (isFetchingRef.current) {
      console.log('⏭️ [useRAIModule] Fetch já em andamento, ignorando...');
      return;
    }

    // 2. SEGUNDO: Marcar como fetching IMEDIATAMENTE
    isFetchingRef.current = true;

    let timeoutId: NodeJS.Timeout | undefined;

    try {
      // 3. TERCEIRO: Debounce DENTRO do try
      await new Promise(resolve => setTimeout(resolve, 100));

      // 4. QUARTO: Cancelar requisição anterior se existir
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // 5. QUINTO: Criar novo controller e executar query
      abortControllerRef.current = new AbortController();
      timeoutId = setTimeout(() => {
        abortControllerRef.current?.abort();
        console.error('⏱️ [useRAIModule] Timeout de 10s atingido');
      }, 10000);

      setLoading(true);
      console.log('🔍 [useRAIModule] Iniciando busca do RAI:', raiId);
      
      const { data: { user } } = await supabase.auth.getUser();
      console.log('🔍 [useRAIModule] Usuário atual:', {
        uid: user?.id,
        email: user?.email
      });

      // Query 1: Módulo RAI via RPC SECURITY DEFINER (raw query)
      const { data: moduleRows, error: moduleError } = await supabase
        .rpc('get_rai_module_full_by_id', { p_rai_id: raiId })
        .abortSignal(abortControllerRef.current.signal) as { data: any[] | null, error: any };

      // Como é RETURNS TABLE, vem como array
      const moduleRow = moduleRows && moduleRows.length > 0 ? moduleRows[0] : null;

      console.log('[useRAIModule] 🔍 RPC get_rai_module_full_by_id result:', {
        found: !!moduleRow,
        error: moduleError,
        raiId,
        moduleDataKeys: moduleRow?.module_data ? Object.keys(moduleRow.module_data) : [],
        hasSkillsData: moduleRow?.module_data ? 
          Object.keys(moduleRow.module_data).some(k => k.startsWith('habilidade_')) : false
      });

      if (moduleError && moduleError.code !== 'PGRST116') throw moduleError;

      // Query 2: RAI full data via RPC OTIMIZADA (query direta, não materialized view)
      console.log('🔍 [useRAIModule] Buscando dados completos via RPC otimizada...');
      const startTime = Date.now();
      
      const { data: raiFullData, error: raiFullError } = await supabase
        .rpc('get_rai_full_data_by_id', { p_rai_id: raiId })
        .abortSignal(abortControllerRef.current.signal)
        .maybeSingle();

      const queryTime = Date.now() - startTime;
      console.log(`✅ [useRAIModule] RPC executada em ${queryTime}ms`);

      if (raiFullError && raiFullError.code !== 'PGRST116') {
        console.error('❌ [useRAIModule] Erro ao buscar dados do RAI:', {
          error: raiFullError,
          message: raiFullError.message,
          details: raiFullError.details,
          hint: raiFullError.hint,
          code: raiFullError.code,
          raiId
        });
        throw raiFullError;
      }

      if (!raiFullData) {
        console.warn('⚠️ [useRAIModule] RAI não encontrado via RPC');
        
        // FASE 3: Buscar informações básicas do RAI mesmo sem módulo preenchido
        const { data: raiBasic, error: checkError } = await supabase
          .from('rais')
          .select(`
            id,
            status,
            pea_id,
            created_at,
            peas!inner(
              id,
              pei_discipline_id,
              pei_disciplines!inner(
                discipline:disciplines(id, name),
                pei:peis!inner(
                  id,
                  paee:paees!inner(
                    student:users!paees_student_id_fkey(id, name, identifier)
                  )
                )
              )
            )
          `)
          .eq('id', raiId)
          .maybeSingle();
        
        console.log('[useRAIModule] 🔍 RAI básico encontrado:', {
          exists: !!raiBasic,
          raiData: raiBasic,
          error: checkError
        });
        
        if (raiBasic) {
          setRaiBasicInfo(raiBasic);
        }
        
        setModule(null);
        setLoading(false);
        return;
      }

      // Construir objeto RAIModule otimizado (agora com dados do RPC)
      const raiModule: RAIModule = {
        id: `${raiId}-1`, // ID composto pois RPC não retorna id da tabela
        rai_id: raiId,
        module_number: 1,
        module_data: (moduleRow?.module_data || {}) as RAIModuleData,
        completed: moduleRow?.completed || false,
        last_updated_by: moduleRow?.last_updated_by || null,
        created_at: moduleRow?.created_at || new Date().toISOString(),
        updated_at: moduleRow?.updated_at || new Date().toISOString(),
        rai: {
          id: raiFullData.rai_id,
          status: raiFullData.rai_status,
          prazo_conclusao: raiFullData.prazo_conclusao,
          created_at: raiFullData.rai_created_at,
          pea: {
            id: raiFullData.pea_id,
            teacher: {
              id: raiFullData.teacher_id,
              name: raiFullData.teacher_name,
              email: raiFullData.teacher_email
            },
            pei_discipline: {
              id: raiFullData.pei_discipline_id,
              discipline: {
                id: raiFullData.discipline_id,
                name: raiFullData.discipline_name
              },
              pei: {
                id: raiFullData.pei_id,
                school_year: raiFullData.school_year,
                school_semester: raiFullData.school_semester,
                turno: raiFullData.turno || null,
                course: raiFullData.course_id ? {
                  id: raiFullData.course_id,
                  name: raiFullData.course_name
                } : null,
                course_period: raiFullData.course_period_id ? {
                  period_number: raiFullData.period_number,
                  period_type: raiFullData.period_type
                } : null,
                paee: {
                  id: raiFullData.paee_id,
                  student: {
                    id: raiFullData.student_id,
                    name: raiFullData.student_name,
                    identifier: raiFullData.student_identifier
                  }
                }
              }
            }
          }
        }
      };

      setModule(raiModule);
    } catch (error: any) {
      console.error('❌ [useRAIModule] Erro ao buscar módulo RAI:', error);
      
      if (error.name === 'AbortError') {
        toast({
          variant: 'destructive',
          title: 'Timeout ao carregar RAI',
          description: 'A consulta demorou muito. Tente novamente em instantes.'
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Erro ao carregar RAI',
          description: 'Não foi possível carregar os dados do RAI. Tente novamente.'
        });
      }
    } finally {
      isFetchingRef.current = false;
      setLoading(false);
    }
  }, [raiId, toast]);

  useEffect(() => {
    fetchModule();
  }, [fetchModule]);

  // Cleanup ao desmontar
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const saveModule = useCallback(async (moduleData: RAIModuleData, completed: boolean = false) => {
    if (!raiId) return false;

    console.log('[useRAIModule] 🔄 Iniciando salvamento:', {
      raiId,
      completed,
      dataKeys: Object.keys(moduleData)
    });

    try {
      // Buscar user atual
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error('Usuário não autenticado');

      const { data: userRecord } = await supabase
        .from('users')
        .select('id, name, email')
        .eq('email', userData.user.email)
        .maybeSingle();

      if (!userRecord) throw new Error('Usuário não encontrado');

      // Se está concluindo, adicionar assinaturas
      let enrichedData = { ...moduleData };
      if (completed) {
        const existingSignatures = moduleData.assinaturas || [];
        const hasUserSignature = existingSignatures.some(
          (sig: any) => sig.user_id === userRecord.id
        );

        if (!hasUserSignature) {
          enrichedData.assinaturas = [
            ...existingSignatures,
            {
              user_id: userRecord.id,
              user_name: userRecord.name,
              user_email: userRecord.email,
              role: 'docente_titular',
              signed_at: new Date().toISOString()
            }
          ];
        }

        enrichedData.data_conclusao = new Date().toISOString();
        enrichedData.concluido_por = userRecord.id;
      }

      // Verificar se módulo existe
      const { data: existingModule } = await supabase
        .from('rai_modules')
        .select('id')
        .eq('rai_id', raiId)
        .eq('module_number', 1)
        .maybeSingle();

      let result;
      if (existingModule) {
        console.log('[useRAIModule] ♻️ Atualizando módulo existente:', existingModule.id);
        result = await supabase
          .from('rai_modules')
          .update({
            module_data: enrichedData,
            completed,
            last_updated_by: userRecord.id,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingModule.id)
          .select()
          .single();
      } else {
        console.log('[useRAIModule] ➕ Criando novo módulo RAI');
        result = await supabase
          .from('rai_modules')
          .insert({
            rai_id: raiId,
            module_number: 1,
            module_data: enrichedData,
            completed,
            last_updated_by: userRecord.id
          })
          .select()
          .single();
      }

      console.log('[useRAIModule] 📊 Resultado da operação:', { 
        error: result.error, 
        hasData: !!result.data,
        operation: existingModule ? 'UPDATE' : 'INSERT'
      });

      if (result.error) {
        console.error('[useRAIModule] ❌ Erro SQL:', result.error);
        throw result.error;
      }

      // ✅ VALIDAÇÃO CRÍTICA: Garantir que dados foram retornados
      if (!result.data) {
        const errorMsg = existingModule 
          ? 'Falha ao atualizar módulo RAI. Nenhum dado foi retornado. Verifique as permissões RLS.'
          : 'Falha ao criar módulo RAI. Nenhum dado foi retornado. Verifique as permissões RLS.';
        console.error('[useRAIModule] ⚠️ Nenhum dado retornado após operação!');
        throw new Error(errorMsg);
      }

      console.log('[useRAIModule] ✅ Módulo salvo com sucesso:', result.data.id);

      // Registrar histórico de edição
      const changedFields = Object.keys(moduleData);
      await supabase.from('module_edit_history').insert({
        module_type: 'rai',
        module_id: result.data.id,
        editor_id: userRecord.id,
        fields_edited: changedFields
      });

      // Se concluído, atualizar status do RAI
      if (completed) {
        await supabase
          .from('rais')
          .update({ status: 'Concluído' })
          .eq('id', raiId);
      }

      // Refresh module
      await fetchModule();

      // Refresh VIEW materializada após salvar
      try {
        await supabase.rpc('refresh_rai_full_data');
      } catch (refreshError) {
        console.warn('Erro ao fazer refresh da VIEW (não crítico):', refreshError);
      }

      toast({
        title: completed ? 'RAI concluído' : 'RAI salvo',
        description: completed 
          ? 'O RAI foi concluído com sucesso.'
          : 'Suas alterações foram salvas.'
      });

      return true;
    } catch (error: any) {
      console.error('[useRAIModule] ❌ Erro ao salvar RAI:', error);
      
      // Mensagem de erro mais específica
      let errorMessage = 'Não foi possível salvar o RAI.';
      
      if (error.message?.includes('RLS') || error.message?.includes('permiss')) {
        errorMessage = 'Você não tem permissão para salvar este RAI. Verifique com o administrador.';
      } else if (error.code === '42501') {
        errorMessage = 'Permissão negada. Verifique as políticas RLS com o administrador.';
      } else if (error.message) {
        errorMessage = error.message;
      }

      toast({
        variant: 'destructive',
        title: 'Erro ao salvar',
        description: errorMessage
      });
      return false;
    }
  }, [raiId, fetchModule, toast]);

  return {
    module,
    raiBasicInfo,
    loading,
    fetchModule,
    saveModule
  };
};