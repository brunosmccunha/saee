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

      if (error) throw error;

      const demands: Demand[] = (data || []).map((row: any) => ({
        id: row.id,
        title: row.title,
        description: row.description,
        status: row.status,
        priority: row.priority,
        created_at: row.created_at,
        updated_at: row.updated_at,
        due_date: row.due_date,
        completed_at: row.completed_at,
        group_id: row.group_id,
        paee_id: row.paee_id,
        pei_id: row.pei_id,
        created_by: row.created_by,
        assigned_to: row.assigned_to,
        creator: row.creator_name ? { 
          name: row.creator_name, 
          email: row.creator_email 
        } : undefined,
        assigned: row.assigned_name ? { 
          name: row.assigned_name, 
          email: row.assigned_email 
        } : undefined,
        student: row.student_name ? { 
          name: row.student_name, 
          identifier: row.student_identifier 
        } : undefined,
        course: row.course_name ? { 
          name: row.course_name 
        } : undefined,
        group: row.group_name ? { 
          name: row.group_name 
        } : undefined,
      }));

      return demands;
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