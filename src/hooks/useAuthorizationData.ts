import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface AuthorizationData {
  // Dados da tabela paee_authorization_requests
  requestStatus: string | null;
  requestedAt: string | null;
  respondedAt: string | null;
  confirmedAt: string | null;
  response: string | null;
  responseData: any;
  
  // Dados da tabela paee_authorization_history
  authorized: boolean | null;
  authorizationDate: string | null;
  authorizerType: string | null;
  authorizerWasMinor: boolean | null;
  authorizerAgeAtTime: number | null;
  authorizerName: string | null;
  notes: string | null;
  
  // Dados da tabela paees (refusal_declaration_data)
  refusalDeclarationData: any;
}

export const useAuthorizationData = (paeeId: string | undefined) => {
  const [data, setData] = useState<AuthorizationData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAuthorizationData = async () => {
      if (!paeeId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        console.log('📡 Buscando dados de autorização para PAEE:', paeeId);

        // Buscar a solicitação mais recente ATIVA/COMPLETA usando RPC seguro
        const { data: requestDataArray, error: requestError } = await supabase
          .rpc('get_paee_authorization_request_secure', { p_paee_id: paeeId });

        if (requestError) throw requestError;
        
        const requestData = requestDataArray?.[0] || null;
        console.log('📄 Solicitação encontrada:', requestData);

        // Buscar histórico de autorização usando RPC seguro
        const { data: historyDataArray, error: historyError } = await supabase
          .rpc('get_paee_authorization_history_secure', { p_paee_id: paeeId });

        if (historyError) throw historyError;
        
        const historyData = historyDataArray?.[0] || null;
        console.log('📜 Histórico encontrado:', historyData);

        // Buscar refusal_declaration_data do PAEE
        const { data: paeeData, error: paeeError } = await supabase
          .from('paees')
          .select('refusal_declaration_data')
          .eq('id', paeeId)
          .single();

        if (paeeError) throw paeeError;

        // Buscar nome do autorizador
        let authorizerName = null;
        if (requestData?.response_data && typeof requestData.response_data === 'object') {
          const responseDataObj = requestData.response_data as any;
          authorizerName = responseDataObj.nome_autorizador || null;
        }
        
        if (!authorizerName && historyData?.authorized_by) {
          const { data: userData } = await supabase
            .from('users')
            .select('name')
            .eq('id', historyData.authorized_by)
            .single();
          authorizerName = userData?.name || null;
        }

        const resultData = {
          requestStatus: requestData?.status || null,
          requestedAt: requestData?.requested_at || null,
          respondedAt: requestData?.responded_at || null,
          confirmedAt: requestData?.confirmed_at || null,
          response: requestData?.response || null,
          responseData: requestData?.response_data || null,
          
          authorized: historyData?.authorized ?? null,
          authorizationDate: requestData?.confirmed_at || historyData?.authorization_date || null,
          authorizerType: historyData?.authorizer_type || null,
          authorizerWasMinor: historyData?.authorizer_was_minor ?? null,
          authorizerAgeAtTime: historyData?.authorizer_age_at_time || null,
          authorizerName: authorizerName,
          notes: historyData?.notes || null,
          
          refusalDeclarationData: paeeData?.refusal_declaration_data || null,
        };

        console.log('✅ Dados de autorização processados:', resultData);
        setData(resultData);
      } catch (error: any) {
        console.error('❌ Erro ao buscar dados de autorização:', error);
        toast.error('Erro ao carregar dados de autorização');
        setData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchAuthorizationData();
  }, [paeeId]);

  return { data, loading };
};
