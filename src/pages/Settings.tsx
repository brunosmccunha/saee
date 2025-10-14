import React from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useSettings } from '@/hooks/useSettings';
import { usePasswordChange } from '@/hooks/usePasswordChange';
import { useAuth } from '@/context/AuthContext';
import { useUsers } from '@/hooks/useUsers';
import { useActiveSessions } from '@/hooks/useActiveSessions';
import { ProfileTab } from '@/components/settings/ProfileTab';
import { AccountTab } from '@/components/settings/AccountTab';
import { NotificationsTab } from '@/components/settings/NotificationsTab';
import { AppearanceTab } from '@/components/settings/AppearanceTab';

const Settings: React.FC = () => {
  const { settings, loading, saveSettings, updateSetting } = useSettings();
  const { changePassword, loading: passwordLoading } = usePasswordChange();
  const { user } = useAuth();
  const { users, updateUser, loading: usersLoading } = useUsers();
  const { sessions, loading: sessionsLoading, terminateSession } = useActiveSessions();
  
  const currentUser = users.find(u => u.email === user?.email);

  const handleProfileSave = async (profileData: { name: string }) => {
    if (!currentUser) {
      console.error('Usuário não encontrado');
      return;
    }

    const success = await updateUser(currentUser.id, {
      name: profileData.name,
    });

    if (success) {
      saveSettings({ name: profileData.name });
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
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
