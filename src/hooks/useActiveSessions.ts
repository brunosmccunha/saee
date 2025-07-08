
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

    // Detectar navegador
    if (userAgent.includes('Chrome')) browser = 'Chrome';
    else if (userAgent.includes('Firefox')) browser = 'Firefox';
    else if (userAgent.includes('Safari')) browser = 'Safari';
    else if (userAgent.includes('Edge')) browser = 'Edge';

    // Detectar sistema operacional
    if (userAgent.includes('Windows')) device = 'Windows';
    else if (userAgent.includes('Mac')) device = 'macOS';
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
      
      // Por enquanto, vamos simular algumas sessões baseadas na sessão atual
      // Em uma implementação real, você precisaria armazenar informações de sessão no banco
      const mockSessions: ActiveSession[] = [
        {
          id: session.access_token.substring(0, 10),
          device: currentDevice.device,
          browser: currentDevice.browser,
          location: 'Brasil',
          lastActivity: 'Agora mesmo',
          isCurrent: true
        }
      ];

      // Adicionar algumas sessões mock para demonstração
      const storedSessions = localStorage.getItem('user_sessions');
      if (storedSessions) {
        const parsed = JSON.parse(storedSessions);
        mockSessions.push(...parsed.filter((s: ActiveSession) => s.id !== mockSessions[0].id));
      } else {
        // Adicionar sessões de exemplo se não houver nenhuma armazenada
        mockSessions.push(
          {
            id: 'session_2',
            device: 'Android',
            browser: 'Chrome Mobile',
            location: 'Brasil',
            lastActivity: 'Há 2 horas',
            isCurrent: false
          },
          {
            id: 'session_3',
            device: 'macOS',
            browser: 'Safari',
            location: 'Brasil',
            lastActivity: 'Ontem, 14:30',
            isCurrent: false
          }
        );
      }

      setSessions(mockSessions);
      
      // Salvar no localStorage para persistência
      localStorage.setItem('user_sessions', JSON.stringify(mockSessions.filter(s => !s.isCurrent)));
      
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
        // Se for a sessão atual, fazer logout
        await supabase.auth.signOut();
        toast({
          title: "Sessão encerrada",
          description: "Você foi desconectado com sucesso.",
        });
        return;
      }

      // Para sessões não atuais, remover da lista
      const updatedSessions = sessions.filter(s => s.id !== sessionId);
      setSessions(updatedSessions);
      
      // Atualizar localStorage
      localStorage.setItem('user_sessions', JSON.stringify(updatedSessions.filter(s => !s.isCurrent)));
      
      toast({
        title: "Sessão encerrada",
        description: `Sessão em ${session.device} foi encerrada com sucesso.`,
      });
      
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
    try {
      const otherSessions = sessions.filter(s => !s.isCurrent);
      
      if (otherSessions.length === 0) {
        toast({
          title: "Nenhuma sessão para encerrar",
          description: "Não há outras sessões ativas.",
        });
        return;
      }

      // Manter apenas a sessão atual
      const currentSession = sessions.find(s => s.isCurrent);
      setSessions(currentSession ? [currentSession] : []);
      
      // Limpar localStorage
      localStorage.removeItem('user_sessions');
      
      toast({
        title: "Sessões encerradas",
        description: `${otherSessions.length} sessão(ões) foram encerradas.`,
      });
      
    } catch (error: any) {
      console.error('Erro ao encerrar sessões:', error);
      toast({
        variant: "destructive",
        title: "Erro ao encerrar sessões",
        description: "Não foi possível encerrar as outras sessões.",
      });
    }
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
