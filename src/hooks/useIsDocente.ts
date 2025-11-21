import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';

export const useIsDocente = (peaId?: string, raiId?: string) => {
  const { user } = useAuth();
  const [isDocente, setIsDocente] = useState(false);
  const [isSystemAdmin, setIsSystemAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkPermission = async () => {
      if (!user?.email) {
        setIsDocente(false);
        setIsSystemAdmin(false);
        setLoading(false);
        return;
      }

      // Verificar se é admin da Administração Geral
      const { data: isAdmin } = await supabase.rpc('is_system_admin', {
        _user_email: user.email
      });
      
      setIsSystemAdmin(isAdmin || false);
      
      if (isAdmin) {
        setIsDocente(true); // Admin pode editar tudo
        setLoading(false);
        return;
      }

      // Verificar se é docente da disciplina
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

    checkPermission();
  }, [user, peaId, raiId]);

  return { isDocente, isSystemAdmin, canEdit: isDocente, loading };
};
