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

      // Buscar apenas as demandas sem joins (evita RLS)
      const { data, error } = await supabase
        .from('demands')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Enriquecer com dados via funções seguras
      const enriched = await Promise.all((data || []).map(async (demand: any) => {
        const enrichedDemand: any = { ...demand };

        // Enriquecer dados do PAEE via função segura
        if (demand.paee_id) {
          try {
            const { data: paeeDetails } = await supabase
              .rpc('get_paee_details_secure', { p_paee_id: demand.paee_id });
            
            if (paeeDetails && paeeDetails.length > 0) {
              const paee = paeeDetails[0];
              enrichedDemand.paee = {
                id: paee.id,
                student: {
                  name: paee.student_name,
                  identifier: paee.student_identifier
                }
              };
            }
          } catch (error) {
            console.warn('Sem acesso ao PAEE:', demand.paee_id);
          }
        }

        // Enriquecer dados do PEI via função segura
        if (demand.pei_id) {
          try {
            const { data: peiDetails } = await supabase
              .rpc('get_pei_basic_secure', { p_pei_id: demand.pei_id });
            
            if (peiDetails && peiDetails.length > 0) {
              const pei = peiDetails[0];
              
              // Buscar nome do curso
              const { data: course } = await supabase
                .from('courses')
                .select('name')
                .eq('id', pei.course_id)
                .single();
              
              enrichedDemand.pei = {
                id: pei.id,
                course: {
                  name: course?.name || 'Curso não encontrado'
                },
                turno: pei.turno
              };
            }
          } catch (error) {
            console.warn('Sem acesso ao PEI:', demand.pei_id);
          }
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