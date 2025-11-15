import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { deleteAuthorizationNotifications } from '@/utils/notificationCleanup';

export interface PAEE {
  id: string;
  group_id: string;
  student_id: string;
  status: string;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  student?: {
    id: string;
    name: string;
    identifier: string;
  };
}

const fetchPAEEsData = async (): Promise<PAEE[]> => {
  // FASE 1: Identificar tipo de usuário e filtro necessário
  const { data: { user } } = await supabase.auth.getUser();
  
  let studentFilter: string[] | null = null;
  
  if (user) {
    const { data: currentUser } = await supabase
      .from('users')
      .select('id, type')
      .eq('email', user.email)
      .single();

    if (currentUser?.type === 'Responsável') {
      // Buscar IDs dos estudantes vinculados
      const { data: minors } = await supabase
        .from('users')
        .select('id')
        .eq('responsible_id', currentUser.id);
      
      studentFilter = minors?.map(m => m.id) || [];
      
      // Se não tem dependentes, retornar vazio
      if (studentFilter.length === 0) {
        return [];
      }
    }
  }

  // FASE 2: Buscar PAEEs sem foreign key joins com timeout
  console.log('[usePAEEs] 🔍 Buscando PAEEs...');
  
  const queryPromise = supabase
    .from('paees')
    .select('id, group_id, student_id, status, created_at, updated_at, created_by')
    .order('created_at', { ascending: false });
  
  const timeoutPromise = new Promise((_, reject) => 
    setTimeout(() => reject(new Error('Query timeout após 10s - servidor Supabase lento')), 10000)
  );

  console.log('⏱️ [usePAEEs] Executando query com timeout de 10s...');
  const { data: paeesData, error } = await Promise.race([queryPromise, timeoutPromise]) as any;

  if (error) {
    console.error('[usePAEEs] ❌ Erro ao buscar PAEEs:', error);
    throw error;
  }
  
  console.log('[usePAEEs] ✅ PAEEs encontrados:', paeesData?.length || 0);
  if (!paeesData || paeesData.length === 0) return [];

  // Aplicar filtro de responsible client-side se necessário
  let filteredPaees = paeesData;
  if (studentFilter) {
    filteredPaees = paeesData.filter(p => studentFilter.includes(p.student_id));
  }

  // FASE 3: Buscar students separadamente
  const studentIds = filteredPaees.map(p => p.student_id).filter(Boolean);
  console.log('[usePAEEs] 🔍 Student IDs para buscar:', studentIds.length);
  let studentsMap = new Map();
  
  if (studentIds.length > 0) {
    const { data: studentsData, error: studentsError } = await supabase
      .from('users')
      .select('id, name, identifier')
      .in('id', studentIds);
    
    if (studentsError) {
      console.error('[usePAEEs] ❌ Erro ao buscar students:', studentsError);
    } else {
      console.log('[usePAEEs] ✅ Students encontrados:', studentsData?.length || 0);
      if (studentsData) {
        studentsData.forEach(s => studentsMap.set(s.id, s));
      }
    }
  }

  // FASE 4: Buscar bonds dos estudantes
  let bondsMap: Record<string, string> = {};

  if (studentIds.length > 0) {
    const { data: bondsData, error: bondsError } = await supabase
      .from('user_bonds')
      .select('user_id, identifier')
      .in('user_id', studentIds)
      .eq('type', 'Estudante')
      .eq('active', true);
    
    if (bondsError) {
      console.error('[usePAEEs] ❌ Erro ao buscar user_bonds:', bondsError);
    } else {
      console.log('[usePAEEs] ✅ Bonds encontrados:', bondsData?.length || 0);
      bondsData?.forEach(bond => {
        bondsMap[bond.user_id] = bond.identifier;
      });
    }
  }

  // FASE 5: Enriquecer dados
  const enrichedData = filteredPaees.map(paee => {
    const student = studentsMap.get(paee.student_id);
    const hasStudentData = !!student;
    
    if (!hasStudentData) {
      console.warn('[usePAEEs] ⚠️ Student não encontrado para PAEE:', paee.id, 'student_id:', paee.student_id);
    }
    
    return {
      ...paee,
      student: {
        id: paee.student_id,
        name: student?.name || '-',
        identifier: student?.identifier || bondsMap[paee.student_id] || '-'
      }
    };
  });

  console.log('[usePAEEs] ✅ Dados enriquecidos:', enrichedData.length);
  return enrichedData;
};

export const usePAEEs = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: paees = [], isLoading: loading } = useQuery({
    queryKey: ['paees'],
    queryFn: fetchPAEEsData,
    staleTime: 0, // Sempre buscar dados frescos
    gcTime: 5 * 60 * 1000, // Manter em cache por 5 minutos
    refetchOnWindowFocus: true, // Atualizar ao voltar para a aba
    refetchOnMount: true, // Atualizar ao abrir a página
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      console.log('[Delete PAEE] Chamando função RPC para exclusão com force_delete_peis:', id);
      
      // Forçar exclusão de PEIs vinculados (true)
      const { data, error } = await supabase
        .rpc('delete_paee', { 
          paee_id_param: id,
          force_delete_peis: true
        });
      
      if (error) {
        console.error('[Delete PAEE] Erro ao chamar RPC:', error);
        throw error;
      }
      
      const result = data as { success: boolean; message?: string; error?: string };
      
      if (!result.success) {
        console.error('[Delete PAEE] Função retornou erro:', result.error);
        throw new Error(result.error);
      }
      
      console.log('[Delete PAEE] ✅', result.message);
    },
    onSuccess: () => {
      // FASE 3: Invalidar TODAS as queries relacionadas
      queryClient.invalidateQueries({ queryKey: ['paees'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['pending-authorizations'] });
      queryClient.invalidateQueries({ queryKey: ['deadline-alerts'] });
      
      console.log('[Delete PAEE] ✅ Queries invalidadas');
      
      toast({
        title: 'Sucesso',
        description: 'PAEE e notificações relacionadas excluídos com sucesso.',
      });
    },
    onError: (error: any) => {
      console.error('[Delete PAEE] ❌ Erro ao excluir PAEE:', error);
      toast({
        title: 'Erro ao excluir PAEE',
        description: error.message || 'Não foi possível excluir o PAEE.',
        variant: 'destructive',
      });
    }
  });

  const fetchPAEEs = () => {
    queryClient.invalidateQueries({ queryKey: ['paees'] });
  };


  return {
    paees,
    loading,
    fetchPAEEs,
    deletePAEE: (id: string) => deleteMutation.mutateAsync(id),
  };
};
