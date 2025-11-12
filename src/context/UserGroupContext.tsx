import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface UserGroupContextType {
  userGroupId: string | null;
  isAdmin: boolean;
  isGlobalAdmin: boolean;
  loading: boolean;
}

const UserGroupContext = createContext<UserGroupContextType | undefined>(undefined);

export const UserGroupProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [userGroupId, setUserGroupId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isGlobalAdmin, setIsGlobalAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserGroup = async () => {
      if (!user?.email) {
        setUserGroupId(null);
        setIsAdmin(false);
        setIsGlobalAdmin(false);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        // Buscar o grupo do usuário
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('id')
          .eq('email', user.email)
          .single();

        if (userError || !userData) {
          console.error('Erro ao buscar usuário:', userError);
          setUserGroupId(null);
          setIsAdmin(false);
          setIsGlobalAdmin(false);
          setLoading(false);
          return;
        }

        // Buscar o perfil do usuário e seu grupo
        const { data: profileData, error: profileError } = await supabase
          .from('user_profiles')
          .select(`
            profile_id,
            profile:profiles!user_profiles_profile_id_fkey(
              id,
              name,
              group_id
            )
          `)
          .eq('user_id', userData.id)
          .limit(1)
          .single();

        if (profileError || !profileData || !profileData.profile) {
          console.log('Usuário sem grupo associado');
          setUserGroupId(null);
          setIsAdmin(false);
          setIsGlobalAdmin(false);
          setLoading(false);
          return;
        }

        const profile = Array.isArray(profileData.profile) 
          ? profileData.profile[0] 
          : profileData.profile;

        const isAdminProfile = profile.name === 'Administradores';
        
        // Fetch group info to determine if it's the global admin group
        const { data: groupData, error: groupError } = await supabase
          .from('groups')
          .select('name')
          .eq('id', profile.group_id)
          .maybeSingle();

        if (groupError) {
          console.error('❌ [UserGroupContext] Erro ao buscar grupo:', groupError);
        }

        const isSystemAdmin = isAdminProfile && 
          (groupData?.name === 'Administrador Global' || groupData?.name === 'Administração Geral');

        console.log('🔍 [UserGroupContext] Debug:', {
          userEmail: user.email,
          userGroupId: profile.group_id,
          groupName: groupData?.name,
          isAdmin: isAdminProfile,
          isGlobalAdmin: isSystemAdmin
        });

        setUserGroupId(profile.group_id);
        setIsAdmin(isAdminProfile); // Admin of any group
        setIsGlobalAdmin(isSystemAdmin); // Only admin of global group
      } catch (error) {
        console.error('Erro ao carregar grupo do usuário:', error);
        setUserGroupId(null);
        setIsAdmin(false);
        setIsGlobalAdmin(false);
      } finally {
        setLoading(false);
      }
    };

    fetchUserGroup();
  }, [user?.email]);

  return (
    <UserGroupContext.Provider value={{ userGroupId, isAdmin, isGlobalAdmin, loading }}>
      {children}
    </UserGroupContext.Provider>
  );
};

export const useUserGroup = () => {
  const context = useContext(UserGroupContext);
  if (context === undefined) {
    throw new Error('useUserGroup deve ser usado dentro de um UserGroupProvider');
  }
  return context;
};