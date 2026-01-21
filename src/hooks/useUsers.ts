
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export interface User {
  id: string;
  name: string;
  type: string;
  identifier: string;
  email: string;
  birth_date: string | null;
  responsible_id: string | null;
  created_at: string;
  default_role?: 'titular' | 'substituto';
  active?: boolean;
}

export interface UsersFilters {
  searchTerm: string;
  typeFilter: string;
  statusFilter?: 'all' | 'active' | 'inactive';
}

export interface UsersSorting {
  sortBy: 'name' | 'type' | 'email' | 'created_at';
  sortOrder: 'asc' | 'desc';
}

export interface UsersPagination {
  page: number;
  pageSize: number;
}

export interface UsersResponse {
  users: User[];
  totalCount: number;
  totalPages: number;
}

export const useUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Fetch users with pagination, sorting and filters
  const fetchUsers = async (
    pagination: UsersPagination = { page: 1, pageSize: 20 },
    sorting: UsersSorting = { sortBy: 'created_at', sortOrder: 'desc' },
    filters: UsersFilters = { searchTerm: '', typeFilter: '' }
  ) => {
    setLoading(true);
    try {
      const startIndex = (pagination.page - 1) * pagination.pageSize;
      const endIndex = startIndex + pagination.pageSize - 1;

      // ✅ SEGURANÇA: Usar view users_safe_list que ofusca dados sensíveis
      let query = supabase
        .from('users_safe_list')
        .select('id, name, type, identifier, email, birth_date, responsible_id, created_at, force_password_change, active', { count: 'exact' });

      // Filtro de status (ativo/inativo)
      if (filters.statusFilter === 'active') {
        query = query.eq('active', true);
      } else if (filters.statusFilter === 'inactive') {
        query = query.eq('active', false);
      }

      // Apply filters
      if (filters.searchTerm) {
        query = query.or(`name.ilike.%${filters.searchTerm}%,email.ilike.%${filters.searchTerm}%,identifier.ilike.%${filters.searchTerm}%`);
      }

      if (filters.typeFilter) {
        query = query.eq('type', filters.typeFilter);
      }

      // Apply sorting
      query = query.order(sorting.sortBy, { ascending: sorting.sortOrder === 'asc' });

      // Apply pagination
      query = query.range(startIndex, endIndex);

      const { data, error, count } = await query;

      if (error) throw error;
      
      setUsers((data || []) as User[]);
      setTotalCount(count || 0);
      setTotalPages(Math.ceil((count || 0) / pagination.pageSize));
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar usuários",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  // Get users without active auth accounts (for batch code generation)
  const getUsersWithoutAuth = async () => {
    try {
      // ✅ SEGURANÇA: Usar view users_safe_list
      const { data, error } = await supabase
        .from('users_safe_list')
        .select('id, name, email, identifier, type')
        .eq('force_password_change', true)
        .order('name');

      if (error) throw error;
      return data || [];
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar usuários",
        description: error.message,
      });
      return [];
    }
  };

  // Create a new user using edge function (correct method)
  const createUser = async (userData: { 
    name: string; 
    type: string; 
    identifier: string; 
    email: string; 
    password: string;
    birth_date?: string;
    responsible_id?: string;
    supervised_students?: string[];
    default_role?: 'titular' | 'substituto';
    force_password_change?: boolean;
    last_password_reset?: string;
  }) => {
    try {
      // ✅ CORRETO: Usar edge function create-user que usa admin.createUser()
      // Isso garante criação atômica no auth.users E na tabela users
      const { data, error } = await supabase.functions.invoke('create-user', {
        body: {
          name: userData.name,
          email: userData.email,
          type: userData.type,
          identifier: userData.identifier,
          birth_date: userData.birth_date,
          responsible_id: userData.responsible_id,
          default_role: userData.default_role
        }
      });

      if (error) throw error;

      if (!data.success) {
        throw new Error(data.error || 'Erro ao criar usuário');
      }

      // Se for responsável e tiver estudantes vinculados
      if (userData.type === 'Responsável' && userData.supervised_students?.length) {
        const updates = userData.supervised_students.map(studentId => 
          supabase
            .from('users')
            .update({ responsible_id: data.user_id })
            .eq('id', studentId)
        );
        
        await Promise.all(updates);
      }
      
      // Exibir senha temporária ao criador
      toast({
        title: "Usuário criado com sucesso",
        description: `Usuário ${userData.name} criado. Senha temporária: ${data.temp_password} (Repasse ao usuário, que deverá alterá-la no primeiro acesso)`,
        duration: 15000, // 15 segundos para ter tempo de copiar
      });
      
      await fetchUsers();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao criar usuário",
        description: error.message,
      });
      return false;
    }
  };

  // Update a user
  const updateUser = async (id: string, userData: Partial<Omit<User, 'id' | 'created_at'>>) => {
    try {
      const { error } = await supabase
        .from('users')
        .update(userData)
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Usuário atualizado",
        description: `Usuário atualizado com sucesso`,
      });
      
      await fetchUsers();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao atualizar usuário",
        description: error.message,
      });
      return false;
    }
  };

  // Delete a user
  const deleteUser = async (id: string) => {
    try {
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Usuário excluído",
        description: "Usuário excluído com sucesso",
      });
      
      await fetchUsers();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao excluir usuário",
        description: error.message,
      });
      return false;
    }
  };

  // Deactivate a user (soft delete)
  const deactivateUser = async (id: string) => {
    try {
      const { error } = await supabase
        .from('users')
        .update({ active: false })
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Usuário desativado",
        description: "O usuário foi desativado e não poderá mais acessar o sistema.",
      });
      
      await fetchUsers();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao desativar usuário",
        description: error.message,
      });
      return false;
    }
  };

  // Reactivate a user
  const reactivateUser = async (id: string) => {
    try {
      const { error } = await supabase
        .from('users')
        .update({ active: true })
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Usuário reativado",
        description: "O usuário foi reativado e pode acessar o sistema novamente.",
      });
      
      await fetchUsers();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao reativar usuário",
        description: error.message,
      });
      return false;
    }
  };

  // Fetch responsibles (users of type "Responsável")
  const fetchResponsibles = async () => {
    // ✅ SEGURANÇA: Usar view users_safe_list
    const { data, error } = await supabase
      .from('users_safe_list')
      .select('id, name, identifier')
      .eq('type', 'Responsável')
      .order('name');
    
    if (error) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar responsáveis",
        description: error.message,
      });
      return [];
    }
    
    return data || [];
  };

  // Link responsible to student
  const linkResponsible = async (studentId: string, responsibleId: string) => {
    try {
      const { error } = await supabase
        .from('users')
        .update({ responsible_id: responsibleId })
        .eq('id', studentId);

      if (error) throw error;

      toast({
        title: "Responsável vinculado",
        description: "Responsável vinculado ao estudante com sucesso",
      });

      await fetchUsers();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao vincular responsável",
        description: error.message,
      });
      return false;
    }
  };

  // Get minor students without responsible
  const getMinorStudentsWithoutResponsible = async () => {
    try {
      // ✅ SEGURANÇA: Usar view users_safe_list
      const { data, error } = await supabase
        .from('users_safe_list')
        .select('*')
        .eq('type', 'Estudante')
        .is('responsible_id', null)
        .order('name');

      if (error) throw error;

      // Filter by age (< 18)
      const today = new Date();
      const minorStudents = (data || []).filter(student => {
        if (!student.birth_date) return false;
        
        const birthDate = new Date(student.birth_date);
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        
        return age < 18;
      });

      return minorStudents as User[];
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao buscar estudantes",
        description: error.message,
      });
      return [];
    }
  };

  // Get students by responsible
  const getStudentsByResponsible = async (responsibleId: string) => {
    try {
      // ✅ SEGURANÇA: Usar view users_safe_list
      const { data, error } = await supabase
        .from('users_safe_list')
        .select('*')
        .eq('responsible_id', responsibleId)
        .order('name');

      if (error) throw error;

      return (data || []) as User[];
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao buscar estudantes",
        description: error.message,
      });
      return [];
    }
  };

  // Unlink responsible
  const unlinkResponsible = async (studentId: string) => {
    try {
      const { error } = await supabase
        .from('users')
        .update({ responsible_id: null })
        .eq('id', studentId);

      if (error) throw error;

      toast({
        title: "Responsável desvinculado",
        description: "Responsável desvinculado do estudante com sucesso",
      });

      await fetchUsers();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao desvincular responsável",
        description: error.message,
      });
      return false;
    }
  };

  // Reset user password using Supabase Auth Admin API
  const resetUserPassword = async (userId: string, tempPassword: string): Promise<boolean> => {
    try {
      // 1. Verificar permissão (segurança backend)
      const { data: canManage, error: permError } = await supabase.rpc('can_manage_user', {
        target_user_id: userId
      });

      if (permError || !canManage) {
        toast({
          variant: "destructive",
          title: "Acesso negado",
          description: "Você não tem permissão para redefinir a senha deste usuário."
        });
        return false;
      }

      // 2. Chamar Edge Function para resetar senha via Admin API
      const { data, error } = await supabase.functions.invoke('reset-user-password', {
        body: { 
          userId,
          newPassword: tempPassword 
        }
      });

      if (error) throw error;
      
      if (!data?.success) {
        throw new Error(data?.error || 'Erro ao resetar senha');
      }

      toast({
        title: "Senha redefinida com sucesso",
        description: "Repasse a senha temporária ao usuário."
      });

      return true;
    } catch (error: any) {
      console.error('Erro ao redefinir senha:', error);
      toast({
        variant: "destructive",
        title: "Erro ao redefinir senha",
        description: error.message
      });
      return false;
    }
  };

  const getDesynchronizedUsers = async (): Promise<any[]> => {
    try {
      const { data, error } = await supabase.functions.invoke('get-desynchronized-users');
      
      if (error) throw error;
      
      return data?.users || [];
    } catch (error) {
      console.error('Erro ao buscar usuários dessincronizados:', error);
      throw error;
    }
  };

  const recoverUsers = async (userIds: string[]) => {
    try {
      const { data, error } = await supabase.functions.invoke('recover-deleted-users', {
        body: { user_ids: userIds }
      });
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao recuperar usuários:', error);
      throw error;
    }
  };

  const recoverAllUsers = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('recover-deleted-users', {
        body: { all: true }
      });
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao recuperar todos os usuários:', error);
      throw error;
    }
  };

  return {
    users,
    totalCount,
    totalPages,
    loading,
    fetchUsers,
    getUsersWithoutAuth,
    createUser,
    updateUser,
    deleteUser,
    deactivateUser,
    reactivateUser,
    resetUserPassword,
    fetchResponsibles,
    linkResponsible,
    getMinorStudentsWithoutResponsible,
    getStudentsByResponsible,
    unlinkResponsible,
    getDesynchronizedUsers,
    recoverUsers,
    recoverAllUsers,
  };
};
