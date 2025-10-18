
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

export interface UserSettings {
  // Profile settings
  name: string;
  email: string;
  role: string;
  department: string;
  bio: string;
  
  // Notification settings
  systemUpdates: boolean;
  newDemands: boolean;
  nearDeadlines: boolean;
  dailySummary: boolean;
  importantNotifications: boolean;
  newsletter: boolean;
  
  // Appearance settings
  theme: 'light' | 'dark' | 'system';
  density: 'compact' | 'comfortable' | 'spacious';
  fontSize: 'small' | 'medium' | 'large';
}

const defaultSettings: UserSettings = {
  name: 'João Silva',
  email: 'joao.silva@exemplo.com',
  role: 'Professor',
  department: 'Coordenação de Cursos',
  bio: 'Professor de Informática com especialização em educação inclusiva.',
  systemUpdates: true,
  newDemands: true,
  nearDeadlines: true,
  dailySummary: false,
  importantNotifications: true,
  newsletter: false,
  theme: 'light',
  density: 'comfortable',
  fontSize: 'medium'
};

export const useSettings = () => {
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('userSettings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings({ ...defaultSettings, ...parsed });
      } catch (error) {
        console.error('Error parsing saved settings:', error);
      }
    }
  }, []);

  // Save settings to localStorage
  const saveSettings = async (newSettings: Partial<UserSettings>) => {
    setLoading(true);
    try {
      const updatedSettings = { ...settings, ...newSettings };
      setSettings(updatedSettings);
      localStorage.setItem('userSettings', JSON.stringify(updatedSettings));
      
      // Dispatch custom event for same-tab updates
      window.dispatchEvent(new Event('settingsChanged'));
      
      toast({
        title: "Configurações salvas",
        description: "Suas configurações foram atualizadas com sucesso.",
      });
      
      return true;
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao salvar",
        description: "Não foi possível salvar as configurações.",
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Update specific setting
  const updateSetting = (key: keyof UserSettings, value: any) => {
    saveSettings({ [key]: value });
  };

  // Reset to defaults
  const resetSettings = () => {
    setSettings(defaultSettings);
    localStorage.removeItem('userSettings');
    toast({
      title: "Configurações resetadas",
      description: "Todas as configurações foram restauradas para o padrão.",
    });
  };

  return {
    settings,
    loading,
    saveSettings,
    updateSetting,
    resetSettings
  };
};
