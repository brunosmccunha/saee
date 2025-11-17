import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

export const useAuthorizationRequests = (paeeId: string) => {
  const [activeRequest, setActiveRequest] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const fetchActiveRequest = async () => {
    try {
      // ✅ Log do usuário atual
      const { data: { user } } = await supabase.auth.getUser();
      console.log('👤 [fetchActiveRequest] Usuário autenticado:', { 
        email: user?.email, 
        id: user?.id,
        paeeId 
      });
      
      const { data, error } = await supabase
        .from('paee_authorization_requests')
        .select('*')
        .eq('paee_id', paeeId)
        .in('status', ['pending_authorization', 'authorization_draft', 'completed'])
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      // ✅ Log detalhado do erro
      if (error) {
        console.error('❌ [fetchActiveRequest] Erro ao buscar solicitação:', {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint,
          paeeId
        });
        throw error;
      }
      
      console.log('✅ [fetchActiveRequest] Solicitação encontrada:', { 
        paeeId, 
        status: data?.status, 
        id: data?.id,
        requested_by: data?.requested_by,
        responded_by: data?.responded_by
      });
      
      setActiveRequest(data);
    } catch (error: any) {
      console.error('💥 [fetchActiveRequest] EXCEÇÃO ao buscar solicitação:', {
        error,
        message: error?.message,
        paeeId
      });
      // NÃO silenciar o erro - deixar ele aparecer no console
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
        description: "Você pode enviar uma nova solicitação a qualquer momento",
      });

      // Invalidar todos os caches relevantes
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

      // Invalidar todos os caches relacionados
      queryClient.invalidateQueries({ queryKey: ['paee-modules', paeeId] });
      queryClient.invalidateQueries({ queryKey: ['paee', paeeId] });
      queryClient.invalidateQueries({ queryKey: ['authorization-data', paeeId] });
      queryClient.invalidateQueries({ queryKey: ['paee_authorization_history', paeeId] });
      queryClient.invalidateQueries({ queryKey: ['pending-authorizations'] });
      queryClient.invalidateQueries({ queryKey: ['paees'] });

      await fetchActiveRequest();
      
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

  const reforwardAuthorization = async (preventDuplicate = true) => {
    // Prevenir múltiplas chamadas simultâneas via closure
    if ((reforwardAuthorization as any)._sending) {
      console.log('⚠️ Já existe uma solicitação em andamento (closure check)');
      return false;
    }

    // Verificar se já existe solicitação ativa
    if (preventDuplicate && activeRequest?.status === 'pending_authorization') {
      toast({
        variant: "default",
        title: "Solicitação já existe",
        description: "Já existe uma solicitação de autorização pendente",
      });
      return false;
    }

    try {
      (reforwardAuthorization as any)._sending = true;
      console.log('🚀 Iniciando reforward de autorização para PAEE:', paeeId);
      
      const { data, error } = await supabase.functions.invoke('reforward-authorization', {
        body: { paeeId },
      });

      if (error) throw error;

      console.log('✅ Resposta da edge function:', data);

      toast({
        title: "Solicitação reenviada",
        description: "O responsável foi notificado novamente",
      });

      // Invalidar todos os caches relacionados
      queryClient.invalidateQueries({ queryKey: ['authorization-data', paeeId] });
      queryClient.invalidateQueries({ queryKey: ['paee_authorization_history', paeeId] });
      queryClient.invalidateQueries({ queryKey: ['paee_authorization_requests', paeeId] });
      queryClient.invalidateQueries({ queryKey: ['pending-authorizations'] });
      queryClient.invalidateQueries({ queryKey: ['paees'] });

      await fetchActiveRequest();
      return true;
    } catch (error: any) {
      console.error('❌ Erro ao reenviar autorização:', error);
      toast({
        variant: "destructive",
        title: "Erro ao reenviar solicitação",
        description: error.message || "Tente novamente mais tarde",
      });
      return false;
    } finally {
      (reforwardAuthorization as any)._sending = false;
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
