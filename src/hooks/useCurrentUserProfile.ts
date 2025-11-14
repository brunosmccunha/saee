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

      // OTIMIZAÇÃO: Usar função SECURITY DEFINER que bypassa RLS
      const result = await supabase.rpc('get_own_user_profile' as any).maybeSingle();
      const data = result.data as { id: string; email: string; force_password_change: boolean } | null;
      const error = result.error;

      if (!error && data) {
        // A função retorna apenas dados essenciais
        // Se precisar de todos os campos, fazer query adicional
        setProfileData(data as any);
      }
      setLoading(false);
    };

    fetchProfile();
  }, [user?.email, user?.id]);

  return { profileData, loading };
};
