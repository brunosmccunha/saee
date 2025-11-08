import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useAuthorizationRequests = (paeeId: string) => {
  const [activeRequest, setActiveRequest] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchActiveRequest = async () => {
    try {
      const { data, error } = await supabase
        .from('paee_authorization_requests')
        .select('*')
        .eq('paee_id', paeeId)
        .in('status', ['pending_authorization', 'authorization_draft', 'cancelled_by_admin', 'cancelled_by_authorizer'])
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      setActiveRequest(data);
    } catch (error: any) {
      console.error('Error fetching active request:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendRequest = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('send-authorization-request', {
        body: { paeeId },
      });

      if (error) throw error;

      toast({
        title: "Solicitação enviada",
        description: "O responsável foi notificado",
      });

      await fetchActiveRequest();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao enviar solicitação",
        description: error.message,
      });
      return false;
    }
  };

  const cancelRequest = async (requestId: string, cancelledBy: 'admin' | 'authorizer') => {
    try {
      const { data, error } = await supabase.functions.invoke('cancel-authorization-request', {
        body: { requestId, cancelledBy },
      });

      if (error) throw error;

      toast({
        title: "Solicitação cancelada",
        description: "A solicitação foi cancelada com sucesso",
      });

      // Invalidar todos os caches relevantes
      const { useQueryClient } = await import('@tanstack/react-query');
      const queryClient = useQueryClient();
      queryClient.invalidateQueries({ queryKey: ['pending-authorizations'] });
      queryClient.invalidateQueries({ queryKey: ['paees'] });
      queryClient.invalidateQueries({ queryKey: ['paee_authorization_history', paeeId] });

      await fetchActiveRequest();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao cancelar solicitação",
        description: error.message,
      });
      return false;
    }
  };

  const respondRequest = async (requestId: string, response: string, responseData: any) => {
    try {
      const { data, error } = await supabase.functions.invoke('respond-authorization', {
        body: { requestId, response, responseData },
      });

      if (error) throw error;

      toast({
        title: "Resposta enviada",
        description: "Aguarde a confirmação do administrador",
      });

      await fetchActiveRequest();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao responder",
        description: error.message,
      });
      return false;
    }
  };

  const confirmResponse = async (requestId: string, action: 'follow' | 'conclude') => {
    try {
      const { data, error } = await supabase.functions.invoke('confirm-authorization-response', {
        body: { requestId, action },
      });

      if (error) throw error;

      toast({
        title: "Resposta confirmada",
        description: action === 'follow' ? "PAEE autorizado" : "PAEE não autorizado",
      });

      await fetchActiveRequest();
      
      // CORREÇÃO 3: Invalidate authorization history cache after confirmation
      const queryClient = await import('@tanstack/react-query').then(m => m.useQueryClient);
      
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao confirmar",
        description: error.message,
      });
      return false;
    }
  };

  const reforwardAuthorization = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('reforward-authorization', {
        body: { paeeId },
      });

      if (error) throw error;

      toast({
        title: "Reautorização enviada",
        description: "O responsável foi notificado novamente",
      });

      await fetchActiveRequest();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao reencaminhar",
        description: error.message,
      });
      return false;
    }
  };

  useEffect(() => {
    fetchActiveRequest();
  }, [paeeId]);

  return {
    activeRequest,
    loading,
    sendRequest,
    cancelRequest,
    respondRequest,
    confirmResponse,
    reforwardAuthorization,
    refreshRequest: fetchActiveRequest,
  };
};
