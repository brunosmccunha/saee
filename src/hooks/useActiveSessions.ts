
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export interface ActiveSession {
  id: string;
  device: string;
  browser: string;
  location: string;
  lastActivity: string;
  isCurrent: boolean;
}

export const useActiveSessions = () => {
  const [sessions, setSessions] = useState<ActiveSession[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const getCurrentDeviceInfo = () => {
    const userAgent = navigator.userAgent;
    let browser = 'Navegador Desconhecido';
    let device = 'Dispositivo Desconhecido';

    // Detectar navegador mais específico
    if (userAgent.includes('OPR') || userAgent.includes('Opera')) browser = 'Opera';
    else if (userAgent.includes('Edg')) browser = 'Microsoft Edge';
    else if (userAgent.includes('Chrome') && !userAgent.includes('Edg')) browser = 'Chrome';
    else if (userAgent.includes('Firefox')) browser = 'Firefox';
    else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) browser = 'Safari';

    // Detectar sistema operacional
    if (userAgent.includes('Windows NT')) device = 'Windows';
    else if (userAgent.includes('Mac OS X')) device = 'macOS';
    else if (userAgent.includes('Linux')) device = 'Linux';
    else if (userAgent.includes('Android')) device = 'Android';
    else if (userAgent.includes('iPhone') || userAgent.includes('iPad')) device = 'iOS';

    return { browser, device };
  };

  const loadSessions = async () => {
    try {
      setLoading(true);
      
      // Obter sessão atual
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        setSessions([]);
        return;
      }

      const currentDevice = getCurrentDeviceInfo();
      
      // Mostrar apenas a sessão atual real
      const currentSession: ActiveSession = {
        id: session.access_token.substring(0, 10),
        device: currentDevice.device,
        browser: currentDevice.browser,
        location: 'Brasil', // Poderia ser obtido via API de geolocalização
        lastActivity: 'Agora mesmo',
        isCurrent: true
      };

      setSessions([currentSession]);
      
    } catch (error: any) {
      console.error('Erro ao carregar sessões:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar sessões",
        description: "Não foi possível carregar as sessões ativas.",
      });
    } finally {
      setLoading(false);
    }
  };

  const terminateSession = async (sessionId: string) => {
    try {
      const session = sessions.find(s => s.id === sessionId);
      
      if (!session) return;

      if (session.isCurrent) {
        // Como só temos a sessão atual, fazer logout
        await supabase.auth.signOut();
        toast({
          title: "Sessão encerrada",
          description: "Você foi desconectado com sucesso.",
        });
        return;
      }
      
    } catch (error: any) {
      console.error('Erro ao encerrar sessão:', error);
      toast({
        variant: "destructive",
        title: "Erro ao encerrar sessão",
        description: "Não foi possível encerrar a sessão.",
      });
    }
  };

  const terminateAllOtherSessions = async () => {
    // Como só temos a sessão atual, não há outras sessões para encerrar
    toast({
      title: "Nenhuma sessão para encerrar",
      description: "Esta é a única sessão ativa.",
    });
  };

  useEffect(() => {
    loadSessions();
  }, []);

  return {
    sessions,
    loading,
    terminateSession,
    terminateAllOtherSessions,
    refreshSessions: loadSessions
  };
};
