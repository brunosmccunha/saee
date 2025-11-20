import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const usePendingActivationCodes = () => {
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchPendingCount = async () => {
    try {
      setLoading(true);
      // ✅ SEGURANÇA: Usar view activation_codes_safe_list
      const { count, error } = await supabase
        .from('activation_codes_safe_list')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending');

      if (error) throw error;
      setPendingCount(count || 0);
    } catch (error) {
      console.error('Erro ao buscar códigos pendentes:', error);
      setPendingCount(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingCount();
  }, []);

  return { pendingCount, loading, refetch: fetchPendingCount };
};
