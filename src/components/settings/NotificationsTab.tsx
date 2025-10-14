import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { UserSettings } from '@/hooks/useSettings';

interface NotificationsTabProps {
  settings: UserSettings;
  onUpdateSetting: (key: keyof UserSettings, value: any) => void;
}

export const NotificationsTab: React.FC<NotificationsTabProps> = ({ 
  settings, 
  onUpdateSetting 
}) => {
  return (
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
                onCheckedChange={(checked) => onUpdateSetting('systemUpdates', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Novas demandas</p>
                <p className="text-sm text-muted-foreground">Receba notificações sobre novas demandas</p>
              </div>
              <Switch 
                checked={settings.newDemands}
                onCheckedChange={(checked) => onUpdateSetting('newDemands', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Prazos próximos</p>
                <p className="text-sm text-muted-foreground">Receba lembretes sobre prazos se aproximando</p>
              </div>
              <Switch 
                checked={settings.nearDeadlines}
                onCheckedChange={(checked) => onUpdateSetting('nearDeadlines', checked)}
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
                onCheckedChange={(checked) => onUpdateSetting('dailySummary', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Notificações importantes</p>
                <p className="text-sm text-muted-foreground">Receba emails para ações que exigem sua atenção</p>
              </div>
              <Switch 
                checked={settings.importantNotifications}
                onCheckedChange={(checked) => onUpdateSetting('importantNotifications', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Boletim informativo</p>
                <p className="text-sm text-muted-foreground">Receba novidades e atualizações sobre o sistema</p>
              </div>
              <Switch 
                checked={settings.newsletter}
                onCheckedChange={(checked) => onUpdateSetting('newsletter', checked)}
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
