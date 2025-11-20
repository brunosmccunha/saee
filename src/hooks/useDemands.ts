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
  // Dados enriquecidos
  paee?: {
    id: string;
    student?: {
      name: string;
      identifier: string;
    };
  };
  pei?: {
    id: string;
    course?: {
      name: string;
    };
    turno: string;
  };
  created_by_user?: {
    name: string;
  };
  assigned_to_user?: {
    name: string;
  };
}

export const useDemands = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: demands = [], isLoading: loading } = useQuery({
    queryKey: ['demands', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];

      const { data, error } = await supabase
        .from('demands')
        .select(`
          *,
          paees!demands_paee_id_fkey(
            id,
            student_id
          ),
          peis!demands_pei_id_fkey(
            id,
            course_id,
            turno
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Enriquecer com dados de usuários, cursos e students
      const enriched = await Promise.all((data || []).map(async (demand: any) => {
        const enrichedDemand: any = { ...demand };

        // Buscar student do PAEE
        if (demand.paees) {
          const { data: student } = await supabase
            .from('users')
            .select('name, identifier')
            .eq('id', demand.paees.student_id)
            .single();
          
          enrichedDemand.paee = {
            id: demand.paees.id,
            student
          };
          delete enrichedDemand.paees;
        }

        // Buscar curso do PEI
        if (demand.peis) {
          const { data: course } = await supabase
            .from('courses')
            .select('name')
            .eq('id', demand.peis.course_id)
            .single();
          
          enrichedDemand.pei = {
            id: demand.peis.id,
            course,
            turno: demand.peis.turno
          };
          delete enrichedDemand.peis;
        }

        // Buscar created_by user
        if (demand.created_by) {
          const { data: user } = await supabase
            .from('users')
            .select('name')
            .eq('id', demand.created_by)
            .single();
          
          enrichedDemand.created_by_user = user;
        }

        // Buscar assigned_to user
        if (demand.assigned_to) {
          const { data: user } = await supabase
            .from('users')
            .select('name')
            .eq('id', demand.assigned_to)
            .single();
          
          enrichedDemand.assigned_to_user = user;
        }

        return enrichedDemand;
      }));

      return enriched as Demand[];
    },
    enabled: !!user?.email,
    staleTime: 1 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchOnMount: true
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
      const { data: userData } = await supabase.auth.getUser();
      const { data: userRecord } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user?.email)
        .single();

      const { data, error } = await supabase
        .from('demands')
        .insert({
          ...demandData,
          created_by: userRecord?.id,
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