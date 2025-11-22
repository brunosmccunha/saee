import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export interface DeadlineAlert {
  id: string;
  tipo: 'PEI' | 'PEA' | 'RAI';
  registro_id: string;
  prazo_vencimento: string;
  status: string;
  responsavel_id: string;
  coordenador_id: string;
  dias_ate_vencimento: number;
  criado_em: string;
  atualizado_em: string;
  estudante_nome?: string;
  estudante_identifier?: string;
  curso_nome?: string;
  disciplina_nome?: string;
  responsavel_nome?: string;
  coordenador_nome?: string;
  // Campos compatíveis com versão anterior
  estudante?: {
    id: string;
    name: string;
    identifier: string;
  };
  curso?: string;
  periodo?: string;
  turno?: string;
  disciplina?: string;
  responsavel?: {
    id: string;
    name: string;
  };
}

export const useDeadlineAlerts = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  console.log('🔍 [useDeadlineAlerts] Hook executado:', {
    hasUser: !!user,
    userEmail: user?.email,
    userId: user?.id
  });

  // Query usando RPC com permissões hierárquicas
  const { data: enrichedAlerts = [], isLoading: loading } = useQuery({
    queryKey: ['deadline-alerts-enriched', user?.email],
    queryFn: async () => {
      console.log('🔍 [useDeadlineAlerts] QueryFn executada para:', user?.email);
      
      if (!user?.email) {
        console.warn('🔍 [useDeadlineAlerts] User ou email não encontrado');
        return [];
      }

      try {
        // ✅ Usar RPC com controle de acesso hierárquico
        const { data, error } = await supabase
          .rpc('get_user_deadline_alerts');

        console.log('[useDeadlineAlerts] Resultado RPC get_user_deadline_alerts:', {
          error: error?.message,
          rows: data?.length,
          sample: data?.[0]
        });

        console.log('🔍 [useDeadlineAlerts] DEBUG Alertas RPC:', {
          total: data?.length || 0,
          userEmail: user.email,
          userId: user.id,
          error: error?.message,
          hasData: !!data,
          firstAlert: data?.[0],
          allAlertIds: data?.map((a: any) => a.id)
        });

        if (error) {
          console.error('❌ [useDeadlineAlerts] Erro na RPC:', error);
          throw error;
        }

        // Filtrar alertas órfãos (sem dados de estudante)
        const validAlerts = (data || []).filter((alert: any) => {
          if (!alert.estudante_nome) {
            console.warn('[useDeadlineAlerts] ⚠️ Alerta órfão detectado:', alert);
            return false;
          }
          return true;
        });

        const transformedAlerts = validAlerts.map((alert: any) => ({
          ...alert,
          estudante: alert.estudante_nome ? {
            id: '',
            name: alert.estudante_nome,
            identifier: alert.estudante_identifier || ''
          } : undefined,
          curso: alert.curso_nome,
          periodo: alert.periodo,
          turno: alert.turno,
          disciplina: alert.disciplina_nome,
          responsavel: alert.responsavel_nome ? {
            id: alert.responsavel_id,
            name: alert.responsavel_nome
          } : undefined
        }));

        console.log('[useDeadlineAlerts] alertas transformados:', {
          total: transformedAlerts.length,
          sample: transformedAlerts[0]
        });

        return transformedAlerts;
      } catch (error: any) {
        console.warn('Erro ao carregar alertas:', error);
        toast({
          variant: 'destructive',
          title: 'Erro ao carregar alertas',
          description: error.message
        });
        return [];
      }
    },
    enabled: !!user?.email,
    staleTime: 1 * 60 * 1000, // Reduzido para 1 minuto para forçar refetch
    gcTime: 10 * 60 * 1000, // 10 minutos
    refetchOnWindowFocus: true, // CRÍTICO: Refetch ao focar na janela
    refetchOnMount: true // CRÍTICO: Sempre refetch ao montar
  });

  // Calcular contadores
  const urgentes = enrichedAlerts.filter(
    (alert: any) => alert.dias_ate_vencimento !== null && alert.dias_ate_vencimento <= 7 && alert.dias_ate_vencimento >= 0
  ).length;

  const vencidos = enrichedAlerts.filter(
    (alert: any) => alert.dias_ate_vencimento !== null && alert.dias_ate_vencimento < 0
  ).length;

  const refetch = async () => {
    await queryClient.invalidateQueries({ queryKey: ['deadline-alerts-enriched'] });
  };

  return {
    alerts: enrichedAlerts as DeadlineAlert[],
    loading,
    urgentes,
    vencidos,
    refetch
  };
};
