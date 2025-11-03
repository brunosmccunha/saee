import React, { useEffect, useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useSettings } from '@/hooks/useSettings';
import { usePasswordChange } from '@/hooks/usePasswordChange';
import { useAuth } from '@/context/AuthContext';
import { useActiveSessions } from '@/hooks/useActiveSessions';
import { ProfileTab } from '@/components/settings/ProfileTab';
import { AccountTab } from '@/components/settings/AccountTab';
import { NotificationsTab } from '@/components/settings/NotificationsTab';
import { AppearanceTab } from '@/components/settings/AppearanceTab';
import { supabase } from '@/integrations/supabase/client';

const Settings: React.FC = () => {
  const { settings, loading, saveSettings, updateSetting } = useSettings();
  const { changePassword, loading: passwordLoading } = usePasswordChange();
  const { user } = useAuth();
  const { sessions, loading: sessionsLoading, terminateSession } = useActiveSessions();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [usersLoading, setUsersLoading] = useState(true);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      if (!user?.email) {
        setUsersLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('email', user.email)
          .single();

        if (!error && data) {
          setCurrentUser(data);
        }
      } catch (error) {
        console.error('Erro ao buscar usuário:', error);
      } finally {
        setUsersLoading(false);
      }
    };

    fetchCurrentUser();
  }, [user?.email]);

  const handleProfileSave = async (profileData: { name: string }) => {
    if (!currentUser) {
      console.error('Usuário não encontrado');
      return;
    }

    try {
      const { error } = await supabase
        .from('users')
        .update({ name: profileData.name })
        .eq('id', currentUser.id);

      if (!error) {
        setCurrentUser({ ...currentUser, name: profileData.name });
        saveSettings({ name: profileData.name });
      }
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6 py-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Configurações</h1>
          <p className="text-muted-foreground">
            Gerencie as configurações do sistema e do seu perfil.
          </p>
        </div>

        <Tabs defaultValue="profile" className="space-y-4">
          <TabsList>
            <TabsTrigger value="profile">Perfil</TabsTrigger>
            <TabsTrigger value="account">Conta</TabsTrigger>
            <TabsTrigger value="notifications">Notificações</TabsTrigger>
            <TabsTrigger value="appearance">Aparência</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-4">
            <ProfileTab
              currentUser={currentUser}
              loading={loading}
              usersLoading={usersLoading}
              onSave={handleProfileSave}
            />
          </TabsContent>

          <TabsContent value="account" className="space-y-4">
            <AccountTab
              passwordLoading={passwordLoading}
              sessionsLoading={sessionsLoading}
              sessions={sessions}
              onPasswordChange={changePassword}
              onTerminateSession={terminateSession}
            />
          </TabsContent>

          <TabsContent value="notifications" className="space-y-4">
            <NotificationsTab
              settings={settings}
              onUpdateSetting={updateSetting}
            />
          </TabsContent>

          <TabsContent value="appearance" className="space-y-4">
            <AppearanceTab
              settings={settings}
              onUpdateSetting={updateSetting}
            />
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
};

export default Settings;
