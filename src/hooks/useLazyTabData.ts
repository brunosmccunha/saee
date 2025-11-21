import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface TabData {
  peis: any[] | null;
  peas: any[] | null;
  rais: any[] | null;
  raiModules: Record<string, any>;
  loadingTab: string | null;
}

export const useLazyTabData = () => {
  const [data, setData] = useState<TabData>({
    peis: null,
    peas: null,
    rais: null,
    raiModules: {},
    loadingTab: null
  });
  const { toast } = useToast();

  const loadPEIs = async (paeeId: string) => {
    if (data.peis) {
      console.log('📦 PEIs já carregados (cache)');
      return data.peis;
    }
    
    console.log('🔄 Carregando PEIs...');
    setData(prev => ({ ...prev, loadingTab: 'peis' }));
    
    try {
      const { data: peisBasic, error } = await supabase
        .from('peis')
        .select('id, status, school_year, school_semester, turno, course_id, course_period_id, coordinator_id')
        .eq('paee_id', paeeId);
      
      if (error) throw error;

      // Buscar courses, course_periods, coordinators em paralelo
      const courseIds = [...new Set((peisBasic || []).map(p => p.course_id).filter(Boolean))];
      const coursePeriodIds = [...new Set((peisBasic || []).map(p => p.course_period_id).filter(Boolean))];
      const coordinatorIds = [...new Set((peisBasic || []).map(p => p.coordinator_id).filter(Boolean))];

      const [coursesRes, coursePeriodsRes, coordinatorsRes] = await Promise.all([
        courseIds.length > 0 
          ? supabase.from('courses').select('id, name').in('id', courseIds)
          : Promise.resolve({ data: [] }),
        coursePeriodIds.length > 0
          ? supabase.from('course_periods').select('id, period_number, period_type').in('id', coursePeriodIds)
          : Promise.resolve({ data: [] }),
        coordinatorIds.length > 0
          ? supabase.from('users').select('id, name, email').in('id', coordinatorIds)
          : Promise.resolve({ data: [] })
      ]);

      // Maps
      const coursesMap = new Map((coursesRes.data || []).map(c => [c.id, c]));
      const coursePeriodsMap = new Map((coursePeriodsRes.data || []).map(cp => [cp.id, cp]));
      const coordinatorsMap = new Map((coordinatorsRes.data || []).map(coord => [coord.id, coord]));

      // Enriquecer PEIs
      const peisData = (peisBasic || []).map(pei => ({
        ...pei,
        course: coursesMap.get(pei.course_id) || null,
        course_period: coursePeriodsMap.get(pei.course_period_id) || null,
        coordinator: coordinatorsMap.get(pei.coordinator_id) || null
      }));
      
      console.log(`✅ ${peisData?.length || 0} PEIs carregados`);
      setData(prev => ({ ...prev, peis: peisData || [], loadingTab: null }));
      return peisData || [];
    } catch (error: any) {
      console.error('❌ Erro ao carregar PEIs:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar PEIs",
        description: error.message
      });
      setData(prev => ({ ...prev, loadingTab: null }));
      return [];
    }
  };

  const loadPEAs = async (paeeId: string) => {
    if (data.peas) {
      console.log('📦 PEAs já carregados (cache)');
      return data.peas;
    }
    
    console.log('🔄 Carregando PEAs diretamente...');
    setData(prev => ({ ...prev, loadingTab: 'peas' }));
    
    try {
      // ✅ NOVA ABORDAGEM: Buscar PEAs diretamente com joins Supabase
      const { data: peasData, error } = await supabase
        .from('peas')
        .select(`
          id, 
          status, 
          pei_discipline_id, 
          teacher_id,
          teacher:users!peas_teacher_id_fkey(id, name, email),
          pei_discipline:pei_disciplines(
            id,
            discipline:disciplines(id, name),
            pei:peis(
              id,
              paee_id,
              course:courses(id, name)
            )
          )
        `)
        .eq('pei_discipline.pei.paee_id', paeeId);
      
      if (error) throw error;

      // Filtrar apenas PEAs que realmente pertencem ao PAEE (pois o Supabase não garante filtragem correta em nested relations)
      const filteredPeas = (peasData || []).filter(pea => 
        pea.pei_discipline?.pei?.paee_id === paeeId
      );
      
      console.log(`✅ ${filteredPeas.length} PEAs carregados diretamente`);
      console.log('📊 [loadPEAs] Estrutura dos PEAs:', {
        count: filteredPeas.length,
        sample: filteredPeas[0],
        hasDiscipline: !!filteredPeas[0]?.pei_discipline?.discipline,
        hasCourse: !!filteredPeas[0]?.pei_discipline?.pei?.course
      });
      
      setData(prev => ({ ...prev, peas: filteredPeas, loadingTab: null }));
      return filteredPeas;
    } catch (error: any) {
      console.error('❌ Erro ao carregar PEAs:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar PEAs",
        description: error.message
      });
      setData(prev => ({ ...prev, loadingTab: null }));
      return [];
    }
  };

  const loadRAIs = async (paeeId: string) => {
    if (data.rais) {
      console.log('📦 RAIs já carregados (cache)');
      return data.rais;
    }
    
    const startTime = performance.now();
    console.log('🔄 Iniciando carregamento de RAIs diretamente...');
    console.log('📍 PAEE ID:', paeeId);
    setData(prev => ({ ...prev, loadingTab: 'rais' }));
    
    try {
      // ✅ NOVA ABORDAGEM: Buscar RAIs diretamente com joins Supabase
      const queryStart = performance.now();
      const { data: raisData, error: raisError } = await supabase
        .from('rais')
        .select(`
          id, 
          status, 
          pea_id, 
          prazo_conclusao, 
          created_at,
          pea:peas(
            id,
            teacher:users!peas_teacher_id_fkey(id, name, email),
            pei_discipline:pei_disciplines(
              id,
              discipline:disciplines(id, name),
              pei:peis(
                id,
                paee_id,
                course:courses(name)
              )
            )
          )
        `)
        .eq('pea.pei_discipline.pei.paee_id', paeeId);
      
      const queryTime = performance.now() - queryStart;
      console.log(`⏱️ Query RAIs levou ${queryTime.toFixed(0)}ms`);
      
      if (raisError) {
        console.error('❌ Erro na query RAIs:', raisError);
        throw raisError;
      }
      
      // Filtrar apenas RAIs que realmente pertencem ao PAEE
      const filteredRais = (raisData || []).filter(rai => 
        rai.pea?.pei_discipline?.pei?.paee_id === paeeId
      );
      
      if (filteredRais.length === 0) {
        console.log('ℹ️ Nenhum RAI encontrado');
        setData(prev => ({ ...prev, rais: [], loadingTab: null }));
        return [];
      }
      
      // Buscar módulos dos RAIs via RPC SECURITY DEFINER
      const modulesMap: Record<string, any> = {};
      
      await Promise.all(
        filteredRais.map(async (rai) => {
          try {
            const { data: moduleRows, error: moduleError } = await supabase
              .rpc('get_rai_module_full_by_id', { p_rai_id: rai.id });

            // RPC retorna array (RETURNS TABLE)
            const moduleRow = moduleRows && moduleRows.length > 0 ? moduleRows[0] : null;

            if (moduleError) {
              console.warn(`⚠️ [loadRAIs] Erro ao buscar módulo do RAI ${rai.id}:`, moduleError);
            } else if (moduleRow?.module_data) {
              modulesMap[rai.id] = moduleRow.module_data;
            }
          } catch (err) {
            console.error(`❌ [loadRAIs] Exceção ao buscar módulo do RAI ${rai.id}:`, err);
          }
        })
      );

      console.log('[loadRAIs] 📊 Módulos RAI carregados via RPC:', {
        count: Object.keys(modulesMap).length,
        raiIds: filteredRais.map(r => r.id),
        modulesWithData: Object.keys(modulesMap)
      });
      
      const totalTime = performance.now() - startTime;
      console.log(`✅ ${filteredRais.length} RAIs carregados em ${totalTime.toFixed(0)}ms`);
      console.log(`✅ ${Object.keys(modulesMap).length} módulos RAI carregados via RPC`);
      
      setData(prev => ({ 
        ...prev, 
        rais: filteredRais, 
        raiModules: modulesMap,
        loadingTab: null 
      }));
      
      return filteredRais;
    } catch (error: any) {
      const totalTime = performance.now() - startTime;
      console.error(`❌ Erro ao carregar RAIs após ${totalTime.toFixed(0)}ms:`, error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar RAIs",
        description: error.message
      });
      setData(prev => ({ ...prev, loadingTab: null }));
      return [];
    }
  };

  return { 
    peis: data.peis, 
    peas: data.peas, 
    rais: data.rais,
    raiModules: data.raiModules,
    loadingTab: data.loadingTab, 
    loadPEIs, 
    loadPEAs, 
    loadRAIs 
  };
};
