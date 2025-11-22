import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';

export interface Demand {
  id: string;
  title: string;
  description: string | null;
  status: 'Pendente' | 'Em andamento' | 'Concluída' | 'Cancelada';
  priority: 'Baixa' | 'Média' | 'Alta' | 'Urgente';
  created_at: string;
  updated_at: string;
  due_date: string | null;
  completed_at: string | null;
  group_id: string | null;
  paee_id: string | null;
  pei_id: string | null;
  created_by: string | null;
  assigned_to: string | null;
  // Dados enriquecidos (vêm direto da RPC)
  paee_student_name?: string;
  paee_student_identifier?: string;
  pei_course_name?: string;
  pei_turno?: string;
  created_by_name?: string;
  assigned_to_name?: string;
}

export const useDemands = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: demands = [], isLoading: loading } = useQuery({
    queryKey: ['demands', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];

      // ✅ FASE 1.3: Usar RPC consolidada - 1 query ao invés de 4×N queries
      const { data, error } = await supabase
        .rpc('get_demands_enriched', { user_email: user.email });

      console.log('[useDemands] Resultado RPC get_demands_enriched:', {
        email: user.email,
        error: error?.message,
        rows: data?.length,
        sample: data?.[0]
      });

      if (error) throw error;

      // Mapear campos da RPC para interface Demand
      const mappedDemands: Demand[] = (data || []).map((item: any) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        status: item.status as any,
        priority: item.priority as any,
        due_date: item.due_date,
        created_at: item.created_at,
        updated_at: item.updated_at,
        completed_at: item.completed_at,
        created_by: item.created_by_id,
        assigned_to: item.assigned_to_id,
        paee_id: item.paee_id,
        pei_id: item.pei_id,
        group_id: item.group_id,
        // Campos enriquecidos
        created_by_name: item.created_by_name,
        created_by_email: item.created_by_email,
        assigned_to_name: item.assigned_to_name,
        assigned_to_email: item.assigned_to_email,
        group_name: item.group_name
      }));

      return mappedDemands;
    },
    enabled: !!user?.email,
    staleTime: 5 * 60 * 1000,     // Cache por 5 min
    gcTime: 10 * 60 * 1000,       // Mantém em memória por 10 min
    refetchOnWindowFocus: false,  // ✅ FASE 1.4: Não refetch ao focar janela
    refetchOnMount: false         // ✅ FASE 1.4: Não refetch ao montar (usa cache)
  });

  const createMutation = useMutation({
    mutationFn: async (demandData: {
      title: string;
      description?: string;
      priority?: 'Baixa' | 'Média' | 'Alta' | 'Urgente';
      due_date?: string;
      assigned_to?: string;
      paee_id?: string;
      pei_id?: string;
      group_id?: string;
    }) => {
      // ✅ Usar RPC para obter ID do usuário atual
      const { data: userId, error: userError } = await supabase.rpc('get_current_user_id');
      
      if (userError || !userId) {
        throw new Error('Não foi possível identificar o usuário atual');
      }

      const { data, error } = await supabase
        .from('demands')
        .insert({
          ...demandData,
          created_by: userId,
          status: 'Pendente'
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['demands'] });
      toast({
        title: 'Demanda criada',
        description: 'A demanda foi criada com sucesso.'
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Erro ao criar demanda',
        description: error.message
      });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Demand> & { id: string }) => {
      const { data, error } = await supabase
        .from('demands')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['demands'] });
      toast({
        title: 'Demanda atualizada',
        description: 'A demanda foi atualizada com sucesso.'
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Erro ao atualizar demanda',
        description: error.message
      });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('demands')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['demands'] });
      toast({
        title: 'Demanda removida',
        description: 'A demanda foi removida com sucesso.'
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Erro ao remover demanda',
        description: error.message
      });
    }
  });

  return {
    demands,
    loading,
    createDemand: createMutation.mutate,
    updateDemand: updateMutation.mutate,
    deleteDemand: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending
  };
};