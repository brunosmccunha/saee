import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';

export interface User {
  id: string;
  name: string;
  email: string;
  type: string;
  identifier: string;
  birth_date?: string;
  created_at: string;
  responsible_id?: string;
  force_password_change?: boolean;
}

export const useCurrentUserProfile = () => {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?.email) {
        setLoading(false);
        return;
      }

      // Usar função SECURITY DEFINER para performance
      const { data: profileBasic, error } = await supabase
        .rpc('get_own_user_profile')
        .maybeSingle();

      if (!error && profileBasic) {
        // Buscar dados completos apenas se necessário (campos extras além de id, email, force_password_change)
        const { data: fullData } = await supabase
          .from('users')
          .select('*')
          .eq('id', profileBasic.id)
          .maybeSingle();
        
        setProfileData(fullData || profileBasic as any);
      }
      setLoading(false);
    };

    fetchProfile();
  }, [user?.email, user?.id]);

  return { profileData, loading };
};
