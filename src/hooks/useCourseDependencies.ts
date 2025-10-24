import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useCourseDependencies = (courseId: string | undefined, shouldCheck: boolean) => {
  const [hasDependencies, setHasDependencies] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (shouldCheck && courseId) {
      checkDependencies();
    }
  }, [shouldCheck, courseId]);

  const checkDependencies = async () => {
    if (!courseId) return;
    
    setLoading(true);
    try {
      // Usando rpc ou queries separadas para evitar problema de tipos
      const { data: periods } = await supabase
        .from('course_periods')
        .select('id')
        .eq('course_id', courseId)
        .limit(1);
      
      const { data: disciplines } = await supabase
        .from('course_disciplines')
        .select('id')
        .eq('course_id', courseId)
        .limit(1);

      const hasData = (periods && periods.length > 0) || (disciplines && disciplines.length > 0);
      setHasDependencies(hasData);
    } catch (error) {
      console.error('Erro ao verificar dependências:', error);
      setHasDependencies(false);
    } finally {
      setLoading(false);
    }
  };

  return { hasDependencies, loading };
};
