
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

export interface Discipline {
  id: string;
  name: string;
  description: string | null;
  group_id: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserDiscipline {
  id: string;
  user_id: string;
  discipline_id: string;
  role: string;
  group_id: string | null;
  created_at: string;
  discipline?: Discipline;
  user?: {
    id: string;
    name: string;
    email: string;
    identifier: string;
  };
}

export const useDisciplines = () => {
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [userDisciplines, setUserDisciplines] = useState<UserDiscipline[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  // Fetch all disciplines
  const fetchDisciplines = async (params?: {
    page?: number;
    pageSize?: number;
    search?: string;
    status?: string;
    sortBy?: 'name' | 'created_at';
    sortOrder?: 'asc' | 'desc';
  }) => {
    setLoading(true);
    try {
      const {
        page = 1,
        pageSize = 25,
        search = '',
        status = 'all',
        sortBy = 'name',
        sortOrder = 'asc'
      } = params || {};

      // ✅ OTIMIZAÇÃO: Queries paralelas
      const [
        { data: userData },
        { data: userProfiles }
      ] = await Promise.all([
        supabase
          .from('users')
          .select('id, type')
          .eq('email', user?.email)
          .single(),
        
        // Buscar perfis do usuário (será usado depois de userData estar disponível)
        user?.email
          ? supabase
              .from('users')
              .select('id')
              .eq('email', user.email)
              .single()
              .then(({ data }) => 
                data?.id 
                  ? supabase
                      .from('user_profiles')
                      .select('profile:profiles(name, group_id)')
                      .eq('user_id', data.id)
                  : { data: null }
              )
          : Promise.resolve({ data: null })
      ]);

      const isCoordenador = userProfiles?.some(up => up.profile?.name === 'Coordenadores de Cursos');

      let query = supabase
        .from('disciplines')
        .select('id, name, description, group_id, active, created_at, updated_at', { count: 'exact' });

      // Filtros
      if (search) {
        query = query.ilike('name', `%${search}%`);
      }

      if (status === 'active') {
        query = query.eq('active', true);
      } else if (status === 'inactive') {
        query = query.eq('active', false);
      }

      // Se for coordenador, usar RPC otimizada
      if (isCoordenador && userData?.id) {
        console.log('📊 [useDisciplines] Coordenador detectado:', {
          userId: userData.id,
          userType: userData.type,
          profiles: userProfiles?.map(up => up.profile?.name)
        });

        const { data, error } = await supabase.rpc(
          'get_coordinator_disciplines',
          {
            p_coordinator_id: userData.id,
            p_search: search || null,
            p_status: status === 'all' ? null : status,
            p_page_size: pageSize,
            p_page: page,
            p_sort_by: sortBy,
            p_sort_order: sortOrder
          }
        );
        
        if (error) throw error;
        
        // ✅ FALLBACK: Se coordenador sem cursos atribuídos, mostrar todas as disciplinas
        if (!data || data.length === 0) {
          console.warn('⚠️ [useDisciplines] Coordenador sem cursos atribuídos - mostrando todas as disciplinas');
          // Continuar para a query normal (não fazer return aqui)
        } else {
          console.log('✅ [useDisciplines] RPC retornou', data.length, 'disciplinas');
          setDisciplines(data);
          setTotalCount(data[0].total_count);
          setLoading(false);
          return; // ← Só retornar se houver dados
        }
      }
      // Se for docente (mas não coordenador), filtrar apenas suas disciplinas
      else if (userData?.type === 'Docente') {
        const { data: userDisciplines } = await supabase
          .from('user_disciplines')
          .select('discipline_id')
          .eq('user_id', userData.id)
          .eq('active', true);

        if (userDisciplines && userDisciplines.length > 0) {
          const disciplineIds = userDisciplines.map(ud => ud.discipline_id);
          query = query.in('id', disciplineIds);
        } else {
          // Docente sem disciplinas atribuídas
          setDisciplines([]);
          setTotalCount(0);
          setLoading(false);
          return;
        }
      }

      // Ordenação
      const ascending = sortOrder === 'asc';
      query = query.order(sortBy, { ascending });

      // Paginação
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;
      
      setDisciplines(data || []);
      setTotalCount(count || 0);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar disciplinas",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  // Fetch user-discipline relationships
  const fetchUserDisciplines = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('user_disciplines')
        .select(`
          *,
          discipline:disciplines(*),
          user:users(id, name, email, identifier)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      setUserDisciplines(data || []);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar relacionamentos",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  // Create a new discipline
  const createDiscipline = async (disciplineData: { 
    name: string; 
    description?: string;
    group_id?: string;
  }) => {
    try {
      const { data, error } = await supabase
        .from('disciplines')
        .insert([disciplineData])
        .select();

      if (error) throw error;
      
      toast({
        title: "Disciplina criada",
        description: `Disciplina ${disciplineData.name} criada com sucesso`,
      });
      
      await fetchDisciplines();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao criar disciplina",
        description: error.message,
      });
      return false;
    }
  };

  // Update a discipline
  const updateDiscipline = async (id: string, disciplineData: { 
    name?: string; 
    code?: string; 
    description?: string;
    group_id?: string;
  }) => {
    try {
      const { error } = await supabase
        .from('disciplines')
        .update(disciplineData)
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Disciplina atualizada",
        description: "Disciplina atualizada com sucesso",
      });
      
      await fetchDisciplines();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao atualizar disciplina",
        description: error.message,
      });
      return false;
    }
  };

  // Assign user to discipline
  const assignUserToDiscipline = async (assignment: {
    user_id: string;
    discipline_id: string;
    role: string;
    group_id?: string;
  }) => {
    try {
      // Verificar se o usuário é professor antes de fazer a atribuição
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('type')
        .eq('id', assignment.user_id)
        .single();

      if (userError) throw userError;

      if (userData.type.toLowerCase() !== 'professor') {
        toast({
          variant: "destructive",
          title: "Acesso negado",
          description: "Apenas professores podem receber disciplinas.",
        });
        return false;
      }

      const { data, error } = await supabase
        .from('user_disciplines')
        .insert([assignment])
        .select();

      if (error) throw error;
      
      toast({
        title: "Professor atribuído",
        description: "Professor atribuído à disciplina com sucesso",
      });
      
      await fetchUserDisciplines();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao atribuir professor",
        description: error.message,
      });
      return false;
    }
  };

  // Remove user from discipline
  const removeUserFromDiscipline = async (assignmentId: string) => {
    try {
      const { error } = await supabase
        .from('user_disciplines')
        .delete()
        .eq('id', assignmentId);

      if (error) throw error;
      
      toast({
        title: "Atribuição removida",
        description: "Professor removido da disciplina com sucesso",
      });
      
      await fetchUserDisciplines();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao remover atribuição",
        description: error.message,
      });
      return false;
    }
  };

  // Toggle discipline status
  const toggleDisciplineStatus = async (id: string, active: boolean) => {
    try {
      const { error } = await supabase
        .from('disciplines')
        .update({ active })
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: active ? "Disciplina ativada" : "Disciplina desativada",
        description: active 
          ? "Disciplina ativada com sucesso" 
          : "Disciplina desativada com sucesso",
      });
      
      await fetchDisciplines();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao atualizar disciplina",
        description: error.message,
      });
      return false;
    }
  };

  // Delete discipline
  const deleteDiscipline = async (id: string) => {
    try {
      const { error } = await supabase
        .from('disciplines')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Disciplina excluída",
        description: "Disciplina excluída com sucesso",
      });
      
      await fetchDisciplines();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao excluir disciplina",
        description: error.message,
      });
      return false;
    }
  };

  useEffect(() => {
    fetchDisciplines();
    fetchUserDisciplines();
  }, []);

  return {
    disciplines,
    totalCount,
    userDisciplines,
    loading,
    fetchDisciplines,
    fetchUserDisciplines,
    createDiscipline,
    updateDiscipline,
    toggleDisciplineStatus,
    assignUserToDiscipline,
    removeUserFromDiscipline,
    deleteDiscipline
  };
};
