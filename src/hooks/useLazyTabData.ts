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
      
      // 2. Buscar PEAs sem foreign key joins
      const { data: peasBasic, error } = await supabase
        .from('peas')
        .select('id, status, pei_discipline_id, teacher_id')
        .in('pei_discipline_id', disciplineIds);
      
      if (error) throw error;

      // 3. Buscar dados relacionados em paralelo
      const teacherIds = [...new Set((peasBasic || []).map(p => p.teacher_id).filter(Boolean))];
      
      const [
        { data: teachersData },
        { data: peiDisciplinesData },
        { data: disciplinesData },
        { data: peisData },
        { data: coursesData }
      ] = await Promise.all([
        // Teachers
        teacherIds.length > 0
          ? supabase.from('users').select('id, name, email').in('id', teacherIds)
          : Promise.resolve({ data: [] }),
        
        // PEI Disciplines (para pegar pei_id e discipline_id)
        disciplineIds.length > 0
          ? supabase.from('pei_disciplines').select('id, pei_id, discipline_id').in('id', disciplineIds)
          : Promise.resolve({ data: [] }),
        
        // Disciplines (para pegar nomes)
        supabase.from('disciplines').select('id, name'),
        
        // PEIs (para pegar course_id)
        supabase.from('peis').select('id, course_id').eq('paee_id', paeeId),
        
        // Courses (para pegar nomes)
        supabase.from('courses').select('id, name')
      ]);

      // Criar maps
      const teachersMap = new Map((teachersData || []).map(t => [t.id, t]));
      const peiDisciplinesMap = new Map((peiDisciplinesData || []).map(pd => [pd.id, pd]));
      const disciplinesMap = new Map((disciplinesData || []).map(d => [d.id, d]));
      const peisMap = new Map((peisData || []).map(p => [p.id, p]));
      const coursesMap = new Map((coursesData || []).map(c => [c.id, c]));

      // ✅ Enriquecer PEAs com estrutura completa
      const peasData = (peasBasic || []).map(pea => {
        const peiDiscipline = peiDisciplinesMap.get(pea.pei_discipline_id);
        const discipline = peiDiscipline ? disciplinesMap.get(peiDiscipline.discipline_id) : null;
        const pei = peiDiscipline ? peisMap.get(peiDiscipline.pei_id) : null;
        const course = pei ? coursesMap.get(pei.course_id) : null;
        
        return {
          ...pea,
          teacher: teachersMap.get(pea.teacher_id) || null,
          pei_discipline: {
            id: pea.pei_discipline_id,
            discipline: discipline || null,
            pei: pei ? {
              id: pei.id,
              course: course || null
            } : null
          }
        };
      });
      
      console.log(`✅ ${peasData?.length || 0} PEAs carregados com estrutura completa`);
      console.log('📊 [loadPEAs] Estrutura dos PEAs:', {
        count: peasData.length,
        sample: peasData[0],
        hasDiscipline: !!peasData[0]?.pei_discipline?.discipline,
        hasCourse: !!peasData[0]?.pei_discipline?.pei?.course
      });
      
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
    
    const startTime = performance.now();
    console.log('🔄 [PASSO 5] Iniciando carregamento de RAIs...');
    console.log('📍 PAEE ID:', paeeId);
    setData(prev => ({ ...prev, loadingTab: 'rais' }));
    
    try {
      // 1. Buscar IDs de disciplinas dos PEIs
      const { data: peiData, error: peiError } = await supabase
        .from('peis')
        .select('pei_disciplines(id)')
        .eq('paee_id', paeeId);
      
      console.log('📊 PEI Data:', peiData);
      console.log('❌ PEI Error:', peiError);
      
      const disciplineIds = peiData?.flatMap(p => 
        p.pei_disciplines?.map((d: any) => d.id) || []
      ) || [];
      
      console.log('📝 Discipline IDs:', disciplineIds);
      
      if (disciplineIds.length === 0) {
        console.log('⚠️ Nenhuma disciplina encontrada');
        setData(prev => ({ ...prev, rais: [], loadingTab: null }));
        return [];
      }
      
      // 2. Buscar IDs de PEAs
      const { data: peaData, error: peaError } = await supabase
        .from('peas')
        .select('id')
        .in('pei_discipline_id', disciplineIds);
      
      console.log('📊 PEA Data:', peaData);
      console.log('❌ PEA Error:', peaError);
      
      const peaIds = peaData?.map(p => p.id) || [];
      
      console.log('📝 PEA IDs:', peaIds);
      
      if (peaIds.length === 0) {
        console.log('⚠️ Nenhum PEA encontrado');
        setData(prev => ({ ...prev, rais: [], loadingTab: null }));
        return [];
      }
      
      // 3. Buscar RAIs SEM JOINs profundos (query simplificada)
      const queryStart = performance.now();
      const { data: raisData, error: raisError } = await supabase
        .from('rais')
        .select('id, status, pea_id, prazo_conclusao, created_at')
        .in('pea_id', peaIds);
      const queryTime = performance.now() - queryStart;
      
      console.log(`⏱️ [PASSO 5] Query RAIs levou ${queryTime.toFixed(0)}ms`);
      console.log('📊 RAIs Data:', raisData);
      console.log('❌ RAIs Error:', raisError);
      
      if (raisError) {
        console.error('❌ [PASSO 5] Erro na query RAIs:', raisError);
        throw raisError;
      }
      
      if (!raisData || raisData.length === 0) {
        console.log('ℹ️ Nenhum RAI encontrado');
        setData(prev => ({ ...prev, rais: [], loadingTab: null }));
        return [];
      }
      
      // 4. Buscar dados complementares em PARALELO (muito mais rápido)
      const [peasDetails, raiModules] = await Promise.all([
        // Query 1: Buscar detalhes dos PEAs com relacionamentos
        supabase
          .from('peas')
          .select(`
            id,
            teacher:users!peas_teacher_id_fkey(id, name, email),
            pei_discipline:pei_disciplines(
              id,
              discipline:disciplines(id, name),
              pei:peis(id, course:courses(name))
            )
          `)
          .in('id', peaIds),
        
        // Query 2: Buscar módulos RAI
        supabase
          .from('rai_modules')
          .select('rai_id, module_data')
          .in('rai_id', raisData.map(r => r.id))
      ]);
      
      if (peasDetails.error) throw peasDetails.error;
      
      // 5. Combinar dados no cliente (mais eficiente que JOINs profundos)
      const peasMap = new Map(
        peasDetails.data?.map(p => [p.id, p]) || []
      );
      
      const modulesMap: Record<string, any> = {};
      raiModules.data?.forEach(m => {
        modulesMap[m.rai_id] = m.module_data;
      });
      
      // 6. Enriquecer RAIs com dados complementares
      const enrichedRais = raisData.map(rai => ({
        ...rai,
        pea: peasMap.get(rai.pea_id) || null
      }));
      
      const totalTime = performance.now() - startTime;
      console.log(`✅ [PASSO 5] ${enrichedRais.length} RAIs carregados em ${totalTime.toFixed(0)}ms`);
      console.log(`✅ [PASSO 5] ${raiModules.data?.length || 0} módulos RAI carregados`);
      console.log(`📦 [PASSO 5] Tamanho dos dados: ${JSON.stringify(enrichedRais).length} bytes`);
      
      setData(prev => ({ 
        ...prev, 
        rais: enrichedRais, 
        raiModules: modulesMap,
        loadingTab: null 
      }));
      
      return enrichedRais;
    } catch (error: any) {
      const totalTime = performance.now() - startTime;
      console.error(`❌ [PASSO 5] Erro ao carregar RAIs após ${totalTime.toFixed(0)}ms:`, error);
      console.error('❌ [PASSO 5] Stack:', error.stack);
      console.error('❌ [PASSO 5] Details:', error.details);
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
