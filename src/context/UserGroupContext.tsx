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
    const CACHE_KEY = 'user_group_cache';
    const CACHE_TTL = 5 * 60 * 1000; // 5 minutos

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

      // ✅ OTIMIZAÇÃO 1: Tentar carregar do cache primeiro
      try {
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) {
          const { data: cachedData, timestamp, email } = JSON.parse(cached);
          if (Date.now() - timestamp < CACHE_TTL && email === user.email) {
            console.log('⚡ [UserGroupContext] Carregando do cache');
            setUserGroupId(cachedData.groupId);
            setIsAdmin(cachedData.isAdmin);
            setIsGlobalAdmin(cachedData.isGlobalAdmin);
            setLoading(false);
            // Revalidar em background
            fetchFromDatabase(startTime, false);
            return;
          }
        }
      } catch (cacheError) {
        console.warn('⚠️ [UserGroupContext] Erro ao ler cache:', cacheError);
      }

      // Se não há cache válido, buscar do banco
      await fetchFromDatabase(startTime, true);
    };

    const fetchFromDatabase = async (startTime: number, updateLoading: boolean) => {
      try {
        if (updateLoading) setLoading(true);

        // ✅ OTIMIZAÇÃO 2: Query flat em vez de JOINs aninhados (elimina stack overflow)
        console.log('📡 [UserGroupContext] Buscando dados do usuário...');
        
        // Primeiro: buscar ID do usuário
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('id')
          .eq('email', user.email)
          .single();

        if (userError || !userData) {
          console.error('❌ [UserGroupContext] Erro ao buscar usuário:', userError);
          setUserGroupId(null);
          setIsAdmin(false);
          setIsGlobalAdmin(false);
          if (updateLoading) setLoading(false);
          return;
        }

        // Segundo: buscar perfil e grupo
        const { data: profileData, error: profileError } = await supabase
          .from('user_profiles')
          .select(`
            profile_id,
            profiles (
              name,
              group_id,
              groups (name)
            )
          `)
          .eq('user_id', userData.id)
          .limit(1)
          .maybeSingle();

        const queryTime = Date.now() - startTime;
        console.log(`⏱️ [UserGroupContext] Queries executadas em ${queryTime}ms`);

        if (profileError || !profileData || !profileData.profiles) {
          console.log('⚠️ [UserGroupContext] Usuário sem grupo associado');
          setUserGroupId(null);
          setIsAdmin(false);
          setIsGlobalAdmin(false);
          if (updateLoading) setLoading(false);
          return;
        }

        const profile = profileData.profiles as any;
        const group = profile.groups;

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

        // ✅ OTIMIZAÇÃO 3: Salvar no cache
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify({
            data: {
              groupId: profile.group_id,
              isAdmin: isAdminProfile,
              isGlobalAdmin: isSystemAdmin
            },
            timestamp: Date.now(),
            email: user.email
          }));
        } catch (cacheError) {
          console.warn('⚠️ [UserGroupContext] Erro ao salvar cache:', cacheError);
        }
      } catch (error) {
        console.error('❌ [UserGroupContext] Exceção:', error);
        setUserGroupId(null);
        setIsAdmin(false);
        setIsGlobalAdmin(false);
      } finally {
        const finalTime = Date.now() - startTime;
        console.log(`🏁 [UserGroupContext] Finalizado em ${finalTime}ms`);
        if (updateLoading) setLoading(false);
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