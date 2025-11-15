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
      const startTime = Date.now();
      console.log('🔄 [UserGroupContext] Iniciando fetch...', { email: user?.email });
      
      if (!user?.email) {
        console.log('⚠️ [UserGroupContext] Sem email de usuário');
        setUserGroupId(null);
        setIsAdmin(false);
        setIsGlobalAdmin(false);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        // ✅ OTIMIZAÇÃO: 1 única query consolidada em vez de 3 sequenciais
        console.log('📡 [UserGroupContext] Executando query consolidada...');
        const { data, error } = await supabase
          .from('users')
          .select(`
            id,
            user_profiles!inner(
              profile:profiles!inner(
                name,
                group_id,
                group:groups!inner(
                  name
                )
              )
            )
          `)
          .eq('email', user.email)
          .limit(1)
          .maybeSingle();

        const queryTime = Date.now() - startTime;
        console.log(`⏱️ [UserGroupContext] Query executada em ${queryTime}ms`);

        if (error || !data) {
          console.error('❌ [UserGroupContext] Erro na query:', error);
          setUserGroupId(null);
          setIsAdmin(false);
          setIsGlobalAdmin(false);
          setLoading(false);
          return;
        }

        // Extrair dados da query consolidada
        const userProfiles = data.user_profiles as any[];
        if (!userProfiles || userProfiles.length === 0 || !userProfiles[0]?.profile) {
          console.log('⚠️ [UserGroupContext] Usuário sem grupo associado');
          setUserGroupId(null);
          setIsAdmin(false);
          setIsGlobalAdmin(false);
          setLoading(false);
          return;
        }

        const profile = userProfiles[0].profile;
        const group = profile.group;

        const isAdminProfile = profile.name === 'Administradores';
        const isSystemAdmin = isAdminProfile && 
          (group?.name === 'Administrador Global' || group?.name === 'Administração Geral');

        console.log('✅ [UserGroupContext] Dados carregados:', {
          userEmail: user.email,
          userGroupId: profile.group_id,
          groupName: group?.name,
          isAdmin: isAdminProfile,
          isGlobalAdmin: isSystemAdmin,
          totalTime: `${Date.now() - startTime}ms`
        });

        setUserGroupId(profile.group_id);
        setIsAdmin(isAdminProfile);
        setIsGlobalAdmin(isSystemAdmin);
      } catch (error) {
        console.error('❌ [UserGroupContext] Exceção:', error);
        setUserGroupId(null);
        setIsAdmin(false);
        setIsGlobalAdmin(false);
      } finally {
        const finalTime = Date.now() - startTime;
        console.log(`🏁 [UserGroupContext] Finalizado em ${finalTime}ms`);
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