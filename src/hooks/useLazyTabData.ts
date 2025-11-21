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
    
    console.log('🔄 Carregando PEAs via RPC...');
    setData(prev => ({ ...prev, loadingTab: 'peas' }));
    
    try {
      const { data: peasData, error } = await supabase
        .rpc('get_peas_by_paee_id', { p_paee_id: paeeId });
      
      if (error) throw error;

      // Transformar dados RPC no formato esperado pela interface
      const formattedPeas = (peasData || []).map(row => ({
        id: row.pea_id,
        status: row.pea_status,
        teacher_id: row.pea_teacher_id,
        pei_discipline_id: row.pea_pei_discipline_id,
        created_at: row.pea_created_at,
        updated_at: row.pea_updated_at,
        periodicidade_avaliacao: row.pea_periodicidade_avaliacao,
        prazo_conclusao: row.pea_prazo_conclusao,
        teacher: row.teacher_id ? {
          id: row.teacher_id,
          name: row.teacher_name,
          email: row.teacher_email
        } : null,
        pei_discipline: {
          id: row.pea_pei_discipline_id,
          discipline: row.discipline_id ? {
            id: row.discipline_id,
            name: row.discipline_name
          } : null,
          pei: {
            id: row.pei_id,
            course: row.course_id ? {
              id: row.course_id,
              name: row.course_name
            } : null
          }
        }
      }));
      
      console.log(`✅ ${formattedPeas.length} PEAs carregados via RPC`);
      setData(prev => ({ ...prev, peas: formattedPeas, loadingTab: null }));
      return formattedPeas;
    } catch (error: any) {
      console.error('❌ Erro ao carregar PEAs:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar PEAs",
        description: error.message
      });
      setData(prev => ({ ...prev, peas: [], loadingTab: null }));
      return [];
    }
  };

  const loadRAIs = async (paeeId: string) => {
    if (data.rais) {
      console.log('📦 RAIs já carregados (cache)');
      return data.rais;
    }
    
    console.log('🔄 Carregando RAIs via RPC...');
    setData(prev => ({ ...prev, loadingTab: 'rais' }));
    
    try {
      const { data: raisData, error } = await supabase
        .rpc('get_rais_by_paee_id', { p_paee_id: paeeId });
      
      if (error) throw error;

      // Transformar dados RPC no formato esperado pela interface
      const formattedRais = (raisData || []).map(row => ({
        id: row.rai_id,
        status: row.rai_status,
        pea_id: row.rai_pea_id,
        prazo_conclusao: row.rai_prazo_conclusao,
        created_at: row.rai_created_at,
        pea: {
          id: row.rai_pea_id,
          teacher_id: row.teacher_id,
          pei_discipline_id: row.pea_pei_discipline_id,
          teacher: row.teacher_id ? {
            id: row.teacher_id,
            name: row.teacher_name,
            email: row.teacher_email
          } : null,
          pei_discipline: {
            id: row.pea_pei_discipline_id,
            discipline: row.discipline_id ? {
              id: row.discipline_id,
              name: row.discipline_name
            } : null,
            pei: {
              id: row.pei_id,
              paee_id: paeeId,
              course: {
                name: row.course_name
              }
            }
          }
        }
      }));

      // Buscar módulos dos RAIs usando RPC existente
      const modulesMap: Record<string, any> = {};
      await Promise.all(
        formattedRais.map(async (rai) => {
          try {
            const { data: moduleRows, error: moduleError } = await supabase
              .rpc('get_rai_module_full_by_id', { p_rai_id: rai.id });
            
            const moduleRow = moduleRows && moduleRows.length > 0 ? moduleRows[0] : null;
            if (moduleRow?.module_data) {
              modulesMap[rai.id] = moduleRow.module_data;
            }
          } catch (err) {
            console.error(`❌ Erro ao buscar módulo do RAI ${rai.id}:`, err);
          }
        })
      );
      
      console.log(`✅ ${formattedRais.length} RAIs carregados via RPC`);
      console.log(`✅ ${Object.keys(modulesMap).length} módulos RAI carregados`);
      
      setData(prev => ({ 
        ...prev, 
        rais: formattedRais, 
        raiModules: modulesMap,
        loadingTab: null 
      }));
      
      return formattedRais;
    } catch (error: any) {
      console.error('❌ Erro ao carregar RAIs:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar RAIs",
        description: error.message
      });
      setData(prev => ({ ...prev, rais: [], loadingTab: null }));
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
