import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useAdministracaoGeralAdmin = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkIsAdmin();
  }, []);

  const checkIsAdmin = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user?.email) {
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.rpc('is_administracao_geral_admin', {
        user_email: user.email
      });

      if (error) throw error;
      setIsAdmin(data || false);
    } catch (error) {
      console.error('Erro ao verificar admin:', error);
      setIsAdmin(false);
    } finally {
      setLoading(false);
    }
  };

  return { isAdmin, loading, checkIsAdmin };
};
