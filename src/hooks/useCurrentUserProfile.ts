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
      const data = result.data as { id: string; email: string; name: string; force_password_change: boolean } | null;
      const error = result.error;

      if (!error && data) {
        // Agora retorna id, email, name e force_password_change
        setProfileData({
          ...data,
          type: '',
          identifier: '',
          created_at: new Date().toISOString()
        } as User);
      }
      setLoading(false);
    };

    fetchProfile();
  }, [user?.email, user?.id]);

  return { profileData, loading };
};

// ✅ FASE 2: Hook simplificado usando RPC check_is_group_admin
export const useIsGroupAdmin = () => {
  const [isGroupAdmin, setIsGroupAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkGroupAdmin = async () => {
      const { data, error } = await supabase.rpc('check_is_group_admin');
      
      if (error) {
        console.error('❌ Erro ao verificar admin de grupo:', error);
        setIsGroupAdmin(false);
      } else {
        setIsGroupAdmin(data || false);
      }
      
      setLoading(false);
    };

    checkGroupAdmin();
  }, []);

  return { isGroupAdmin, loading };
};
