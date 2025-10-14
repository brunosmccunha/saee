import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UserSettings } from '@/hooks/useSettings';

interface AppearanceTabProps {
  settings: UserSettings;
  onUpdateSetting: (key: keyof UserSettings, value: any) => void;
}

export const AppearanceTab: React.FC<AppearanceTabProps> = ({ 
  settings, 
  onUpdateSetting 
}) => {
  return (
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
            onValueChange={(value: 'light' | 'dark' | 'system') => onUpdateSetting('theme', value)}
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
            onValueChange={(value: 'compact' | 'comfortable' | 'spacious') => onUpdateSetting('density', value)}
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
            Controle o espaçamento entre os elementos da interface.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="fontSize">Tamanho da fonte</Label>
          <Select 
            value={settings.fontSize} 
            onValueChange={(value: 'small' | 'medium' | 'large') => onUpdateSetting('fontSize', value)}
          >
            <SelectTrigger id="fontSize">
              <SelectValue placeholder="Selecione o tamanho" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="small">Pequeno</SelectItem>
              <SelectItem value="medium">Médio</SelectItem>
              <SelectItem value="large">Grande</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-sm text-muted-foreground">
            Ajuste o tamanho da fonte para melhor legibilidade.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
