import React, { useState, useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useSettings } from '@/hooks/useSettings';
import { usePasswordChange } from '@/hooks/usePasswordChange';
import { useAuth } from '@/context/AuthContext';
import { useUsers } from '@/hooks/useUsers';
import { useActiveSessions } from '@/hooks/useActiveSessions';
import { Smartphone, Monitor, Globe, AlertTriangle } from 'lucide-react';

const Settings: React.FC = () => {
  const { settings, loading, saveSettings, updateSetting } = useSettings();
  const { changePassword, loading: passwordLoading } = usePasswordChange();
  const { user } = useAuth();
  const { users, updateUser, loading: usersLoading } = useUsers();
  const { sessions, loading: sessionsLoading, terminateSession, terminateAllOtherSessions } = useActiveSessions();
  
  // Find current logged user data
  const currentUser = users.find(u => u.email === user?.email);
  
  // Form states
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    type: currentUser?.type || '',
    identifier: currentUser?.identifier || ''
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Update form when user data is loaded
  useEffect(() => {
    if (currentUser) {
      setProfileForm({
        name: currentUser.name,
        email: currentUser.email,
        type: currentUser.type,
        identifier: currentUser.identifier
      });
    }
  }, [currentUser]);

  const handleProfileSave = async () => {
    if (!currentUser) {
      console.error('Usuário não encontrado');
      return;
    }

    console.log('Salvando perfil:', profileForm);
    
    // Update user in database
    const success = await updateUser(currentUser.id, {
      name: profileForm.name,
      // Email, type, and identifier are not editable in this form
    });

    if (success) {
      // Also save to settings for any additional settings data
      saveSettings({ name: profileForm.name });
    }
  };

  const handlePasswordChange = async () => {
    const success = await changePassword(
      passwordForm.currentPassword,
      passwordForm.newPassword,
      passwordForm.confirmPassword
    );
    
    if (success) {
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    }
  };

  const getDeviceIcon = (device: string) => {
    if (device.includes('Android') || device.includes('iOS')) {
      return <Smartphone className="h-4 w-4" />;
    }
    return <Monitor className="h-4 w-4" />;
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
            <Card>
              <CardHeader>
                <CardTitle>Informações do Perfil</CardTitle>
                <CardDescription>
                  Suas informações pessoais e profissionais.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome Completo</Label>
                    <Input 
                      id="name" 
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({...profileForm, name: e.target.value})}
                      placeholder="Seu nome completo" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input 
                      id="email" 
                      type="email" 
                      value={profileForm.email}
                      disabled 
                      placeholder="Seu email" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="type">Tipo de Usuário</Label>
                    <Input 
                      id="type" 
                      value={profileForm.type}
                      disabled
                      placeholder="Tipo de usuário" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="identifier">Matrícula/CPF</Label>
                    <Input 
                      id="identifier" 
                      value={profileForm.identifier}
                      disabled
                      placeholder="Seu identificador" 
                    />
                  </div>
                </div>
                
                <div className="pt-4">
                  <Button 
                    className="bg-brasil-green hover:bg-brasil-green/90" 
                    onClick={handleProfileSave}
                    disabled={loading || usersLoading}
                  >
                    {(loading || usersLoading) ? "Salvando..." : "Salvar Alterações"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="account" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Segurança da Conta</CardTitle>
                <CardDescription>
                  Atualize a senha da sua conta e gerencie a segurança.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="current-password">Senha Atual</Label>
                    <Input 
                      id="current-password" 
                      type="password" 
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-password">Nova Senha</Label>
                    <Input 
                      id="new-password" 
                      type="password" 
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirmar Nova Senha</Label>
                    <Input 
                      id="confirm-password" 
                      type="password" 
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                    />
                  </div>
                </div>
                <Button 
                  className="bg-brasil-green hover:bg-brasil-green/90" 
                  onClick={handlePasswordChange}
                  disabled={passwordLoading}
                >
                  {passwordLoading ? "Alterando..." : "Alterar Senha"}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Sessões Ativas</CardTitle>
                <CardDescription>
                  Gerencie seus dispositivos e sessões ativas. Encerre sessões suspeitas para manter sua conta segura.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {sessionsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="text-muted-foreground">Carregando sessões...</div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {sessions.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        Nenhuma sessão ativa encontrada.
                      </div>
                    ) : (
                      <>
                        {sessions.map((session, index) => (
                          <div key={session.id} className={`flex items-center justify-between border-b pb-4 ${index === sessions.length - 1 ? 'border-b-0 pb-0' : ''}`}>
                            <div className="flex items-center space-x-3">
                              {getDeviceIcon(session.device)}
                              <div>
                                <p className="font-medium flex items-center gap-2">
                                  {session.browser} em {session.device}
                                  {session.isCurrent && (
                                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                                      Atual
                                    </span>
                                  )}
                                </p>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <Globe className="h-3 w-3" />
                                  <span>{session.location}</span>
                                  <span>•</span>
                                  <span>Última atividade: {session.lastActivity}</span>
                                </div>
                              </div>
                            </div>
                            {!session.isCurrent && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => terminateSession(session.id)}
                              >
                                Encerrar
                              </Button>
                            )}
                          </div>
                        ))}
                        
                        {sessions.filter(s => !s.isCurrent).length > 0 && (
                          <div className="pt-4 border-t">
                            <Button 
                              variant="destructive" 
                              size="sm"
                              onClick={terminateAllOtherSessions}
                              className="flex items-center gap-2"
                            >
                              <AlertTriangle className="h-4 w-4" />
                              Encerrar todas as outras sessões
                            </Button>
                            <p className="text-xs text-muted-foreground mt-2">
                              Isso irá desconectar todos os outros dispositivos, mantendo apenas esta sessão ativa.
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Preferências de Notificação</CardTitle>
                <CardDescription>
                  Configure como e quando deseja receber notificações.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Notificações no sistema</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Atualizações de PEIs</p>
                        <p className="text-sm text-muted-foreground">Receba notificações quando um PEI for atualizado</p>
                      </div>
                      <Switch 
                        checked={settings.systemUpdates}
                        onCheckedChange={(checked) => updateSetting('systemUpdates', checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Novas demandas</p>
                        <p className="text-sm text-muted-foreground">Receba notificações sobre novas demandas</p>
                      </div>
                      <Switch 
                        checked={settings.newDemands}
                        onCheckedChange={(checked) => updateSetting('newDemands', checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Prazos próximos</p>
                        <p className="text-sm text-muted-foreground">Receba lembretes sobre prazos se aproximando</p>
                      </div>
                      <Switch 
                        checked={settings.nearDeadlines}
                        onCheckedChange={(checked) => updateSetting('nearDeadlines', checked)}
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Notificações por email</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Resumo diário</p>
                        <p className="text-sm text-muted-foreground">Receba um resumo diário das atividades</p>
                      </div>
                      <Switch 
                        checked={settings.dailySummary}
                        onCheckedChange={(checked) => updateSetting('dailySummary', checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Notificações importantes</p>
                        <p className="text-sm text-muted-foreground">Receba emails para ações que exigem sua atenção</p>
                      </div>
                      <Switch 
                        checked={settings.importantNotifications}
                        onCheckedChange={(checked) => updateSetting('importantNotifications', checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Boletim informativo</p>
                        <p className="text-sm text-muted-foreground">Receba novidades e atualizações sobre o sistema</p>
                      </div>
                      <Switch 
                        checked={settings.newsletter}
                        onCheckedChange={(checked) => updateSetting('newsletter', checked)}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="appearance" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Aparência</CardTitle>
                <CardDescription>
                  Personalize a aparência da interface do sistema.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="theme">Tema</Label>
                  <Select 
                    value={settings.theme} 
                    onValueChange={(value: 'light' | 'dark' | 'system') => updateSetting('theme', value)}
                  >
                    <SelectTrigger id="theme">
                      <SelectValue placeholder="Selecione um tema" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">Claro</SelectItem>
                      <SelectItem value="dark">Escuro</SelectItem>
                      <SelectItem value="system">Sistema</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground">
                    Escolha entre tema claro, escuro ou use a configuração do seu sistema.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="density">Densidade</Label>
                  <Select 
                    value={settings.density} 
                    onValueChange={(value: 'compact' | 'comfortable' | 'spacious') => updateSetting('density', value)}
                  >
                    <SelectTrigger id="density">
                      <SelectValue placeholder="Selecione a densidade" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="compact">Compacta</SelectItem>
                      <SelectItem value="comfortable">Confortável</SelectItem>
                      <SelectItem value="spacious">Espaçosa</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground">
                    Ajuste o espaçamento dos elementos na interface.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="font-size">Tamanho da fonte</Label>
                  <Select 
                    value={settings.fontSize} 
                    onValueChange={(value: 'small' | 'medium' | 'large') => updateSetting('fontSize', value)}
                  >
                    <SelectTrigger id="font-size">
                      <SelectValue placeholder="Selecione o tamanho da fonte" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small">Pequena</SelectItem>
                      <SelectItem value="medium">Média</SelectItem>
                      <SelectItem value="large">Grande</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground">
                    Ajuste o tamanho da fonte em toda a interface.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
};

export default Settings;
