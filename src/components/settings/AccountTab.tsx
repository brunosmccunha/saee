import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Smartphone, Monitor, Globe, Shield } from 'lucide-react';

interface AccountTabProps {
  passwordLoading: boolean;
  sessionsLoading: boolean;
  sessions: any[];
  onPasswordChange: (currentPassword: string, newPassword: string, confirmPassword: string) => Promise<boolean>;
  onTerminateSession: (sessionId: string) => void;
}

export const AccountTab: React.FC<AccountTabProps> = ({ 
  passwordLoading, 
  sessionsLoading, 
  sessions,
  onPasswordChange,
  onTerminateSession 
}) => {
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handlePasswordChange = async () => {
    const success = await onPasswordChange(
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
    <div className="space-y-4">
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
          <CardTitle>Sessão Ativa</CardTitle>
          <CardDescription>
            Visualize informações sobre sua sessão atual.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sessionsLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-muted-foreground">Carregando sessão...</div>
            </div>
          ) : (
            <div className="space-y-4">
              {sessions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  Nenhuma sessão ativa encontrada.
                </div>
              ) : (
                <>
                  {sessions.map((session) => (
                    <div key={session.id} className="flex items-center justify-between border-b pb-4">
                      <div className="flex items-center space-x-3">
                        {getDeviceIcon(session.device)}
                        <div>
                          <p className="font-medium flex items-center gap-2">
                            {session.browser} em {session.device}
                            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full flex items-center gap-1">
                              <Shield className="h-3 w-3" />
                              Sessão Atual
                            </span>
                          </p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Globe className="h-3 w-3" />
                            <span>{session.location}</span>
                            <span>•</span>
                            <span>Última atividade: {session.lastActivity}</span>
                          </div>
                        </div>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => onTerminateSession(session.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        Sair
                      </Button>
                    </div>
                  ))}
                  
                  <div className="pt-4 border-t">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Shield className="h-4 w-4" />
                      <span>Esta é sua sessão atual. Outras sessões aparecerão aqui quando você fizer login em outros dispositivos.</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
