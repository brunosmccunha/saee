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

  // Query otimizada usando materialized view via RPC
  const { data: enrichedAlerts = [], isLoading: loading } = useQuery({
    queryKey: ['deadline-alerts-enriched', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];

      try {
        const { data, error } = await supabase.rpc('get_deadline_alerts_enriched');

        if (error) throw error;

        // Buscar tipo de usuário para filtrar
        const { data: userData } = await supabase
          .from('users')
          .select('id, type')
          .eq('email', user.email)
          .single();

        if (!userData) return [];

        const userType = userData.type;
        const userId = userData.id;

        // Filtrar alertas e mapear para estrutura compatível
        const filtered = (data || []).filter((alert: any) => {
          if (userType === 'Estudante' || userType === 'Responsável') {
            return alert.responsavel_id === userId;
          }
          return alert.responsavel_id === userId || alert.coordenador_id === userId;
        });

        // Mapear para estrutura compatível com versão anterior
        return filtered.map((alert: any) => ({
          ...alert,
          estudante: alert.estudante_nome ? {
            id: '',
            name: alert.estudante_nome,
            identifier: alert.estudante_identifier || ''
          } : undefined,
          curso: alert.curso_nome,
          disciplina: alert.disciplina_nome,
          responsavel: alert.responsavel_nome ? {
            id: alert.responsavel_id,
            name: alert.responsavel_nome
          } : undefined
        }));
      } catch (error: any) {
        console.warn('Erro ao carregar alertas (fallback):', error);
        toast({
          variant: 'destructive',
          title: 'Erro ao carregar alertas',
          description: error.message
        });
        return [];
      }
    },
    enabled: !!user?.email,
    staleTime: 5 * 60 * 1000, // 5 minutos - cache moderado
    gcTime: 10 * 60 * 1000, // 10 minutos
    refetchOnWindowFocus: false,
    refetchOnMount: false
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
