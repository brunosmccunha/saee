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
      const { data: peisData, error } = await supabase
        .from('peis')
        .select(`
          id, status, school_year, school_semester, turno,
          course:courses(id, name),
          course_period:course_periods(id, period_number, period_type),
          coordinator:users!peis_coordinator_id_fkey(id, name, email)
        `)
        .eq('paee_id', paeeId);
      
      if (error) throw error;
      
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
    
    console.log('🔄 Carregando PEAs...');
    setData(prev => ({ ...prev, loadingTab: 'peas' }));
    
    try {
      // 1. Buscar IDs de disciplinas dos PEIs
      const { data: peiData } = await supabase
        .from('peis')
        .select('pei_disciplines(id)')
        .eq('paee_id', paeeId);
      
      const disciplineIds = peiData?.flatMap(p => 
        p.pei_disciplines?.map((d: any) => d.id) || []
      ) || [];
      
      if (disciplineIds.length === 0) {
        console.log('ℹ️ Nenhuma disciplina encontrada');
        setData(prev => ({ ...prev, peas: [], loadingTab: null }));
        return [];
      }
      
      // 2. Buscar PEAs com query otimizada
      const { data: peasData, error } = await supabase
        .from('peas')
        .select(`
          id, status,
          teacher:users!peas_teacher_id_fkey(id, name, email),
          pei_discipline:pei_disciplines(
            id,
            discipline:disciplines(id, name),
            pei:peis(id, course:courses(name))
          )
        `)
        .in('pei_discipline_id', disciplineIds);
      
      if (error) throw error;
      
      console.log(`✅ ${peasData?.length || 0} PEAs carregados`);
      setData(prev => ({ ...prev, peas: peasData || [], loadingTab: null }));
      return peasData || [];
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
    
    console.log('🔄 Carregando RAIs...');
    setData(prev => ({ ...prev, loadingTab: 'rais' }));
    
    try {
      // 1. Buscar IDs de disciplinas dos PEIs
      const { data: peiData } = await supabase
        .from('peis')
        .select('pei_disciplines(id)')
        .eq('paee_id', paeeId);
      
      const disciplineIds = peiData?.flatMap(p => 
        p.pei_disciplines?.map((d: any) => d.id) || []
      ) || [];
      
      if (disciplineIds.length === 0) {
        console.log('ℹ️ Nenhuma disciplina encontrada');
        setData(prev => ({ ...prev, rais: [], loadingTab: null }));
        return [];
      }
      
      // 2. Buscar IDs de PEAs
      const { data: peaData } = await supabase
        .from('peas')
        .select('id')
        .in('pei_discipline_id', disciplineIds);
      
      const peaIds = peaData?.map(p => p.id) || [];
      
      if (peaIds.length === 0) {
        console.log('ℹ️ Nenhum PEA encontrado');
        setData(prev => ({ ...prev, rais: [], loadingTab: null }));
        return [];
      }
      
      // 3. Buscar RAIs usando pea_id diretamente (query otimizada)
      const { data: raisData, error } = await supabase
        .from('rais')
        .select(`
          id, status, prazo_conclusao,
          pea:peas(
            id,
            teacher:users!peas_teacher_id_fkey(id, name, email),
            pei_discipline:pei_disciplines(
              id,
              discipline:disciplines(id, name),
              pei:peis(id, course:courses(name))
            )
          )
        `)
        .in('pea_id', peaIds);
      
      if (error) throw error;
      
      console.log(`✅ ${raisData?.length || 0} RAIs carregados`);
      
      // 4. Buscar módulos de todos os RAIs de uma vez
      if (raisData && raisData.length > 0) {
        const raiIds = raisData.map(r => r.id);
        const { data: modulesData } = await supabase
          .from('rai_modules')
          .select('*')
          .in('rai_id', raiIds);
        
        const modulesMap: Record<string, any> = {};
        modulesData?.forEach(module => {
          modulesMap[module.rai_id] = module.module_data;
        });
        
        console.log(`✅ ${modulesData?.length || 0} módulos RAI carregados`);
        setData(prev => ({ 
          ...prev, 
          rais: raisData || [], 
          raiModules: modulesMap,
          loadingTab: null 
        }));
      } else {
        setData(prev => ({ ...prev, rais: raisData || [], loadingTab: null }));
      }
      
      return raisData || [];
    } catch (error: any) {
      console.error('❌ Erro ao carregar RAIs:', error);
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
