import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useUnifiedPermissions } from './useUnifiedPermissions';

export const useIsDocente = (peaId?: string, raiId?: string) => {
  const { user } = useAuth();
  const { isSystemAdmin, loading: permsLoading } = useUnifiedPermissions();
  const [isDocente, setIsDocente] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkPermission = async () => {
      if (!user?.email) {
        setIsDocente(false);
        setLoading(false);
        return;
      }

      // ✅ Usar isSystemAdmin do hook unificado
      if (isSystemAdmin) {
        setIsDocente(true);
        setLoading(false);
        return;
      }

      // ✅ Manter apenas queries específicas de PEA/RAI
      if (peaId) {
        const { data: pea } = await supabase
          .from('peas')
          .select('teacher:users!peas_teacher_id_fkey(email)')
          .eq('id', peaId)
          .single();
        
        setIsDocente(pea?.teacher?.email === user.email);
      } else if (raiId) {
        const { data: rai } = await supabase
          .from('rais')
          .select('pea:peas(teacher:users!peas_teacher_id_fkey(email))')
          .eq('id', raiId)
          .single();
        
        setIsDocente(rai?.pea?.teacher?.email === user.email);
      }

      setLoading(false);
    };

    if (!permsLoading) {
      checkPermission();
    }
  }, [user, peaId, raiId, isSystemAdmin, permsLoading]);

  return { 
    isDocente, 
    isSystemAdmin, 
    canEdit: isDocente, 
    loading: loading || permsLoading 
  };
};
