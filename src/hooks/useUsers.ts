
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import * as bcrypt from 'bcryptjs-react';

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
}

export interface UsersFilters {
  searchTerm: string;
  typeFilter: string;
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

      let query = supabase
        .from('users')
        .select('id, name, type, identifier, email, birth_date, responsible_id, created_at, default_role', { count: 'exact' });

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

  // Create a new user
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
      // Verificar se o usuário já existe
      const { data: existingUser, error: checkError } = await supabase
        .from('users')
        .select('*')
        .or(`email.eq.${userData.email},identifier.eq.${userData.identifier}`)
        .limit(1);

      if (checkError) throw checkError;

      if (existingUser && existingUser.length > 0) {
        let message = "Usuário já existe";
        if (existingUser[0].email === userData.email) {
          message = "Este e-mail já está registrado.";
        } else if (existingUser[0].identifier === userData.identifier) {
          message = "Este identificador (matrícula/CPF) já está registrado.";
        }
        
        toast({
          variant: "destructive",
          title: "Erro ao criar usuário",
          description: message,
        });
        return false;
      }

      // Verificar força da senha (feito também no backend)
      const { data: passwordCheck, error: passwordError } = await supabase
        .rpc('check_password_strength', { password: userData.password });

      if (passwordError) throw passwordError;

      if (!passwordCheck) {
        toast({
          variant: "destructive",
          title: "Senha fraca",
          description: "A senha não atende aos requisitos de segurança.",
        });
        return false;
      }

      // Hash da senha (tipicamente isso seria feito no servidor, mas para demonstração)
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(userData.password, salt);

      // Inserir usuário
      const { data: newUser, error } = await supabase
        .from('users')
        .insert([{ 
          name: userData.name, 
          type: userData.type, 
          identifier: userData.identifier, 
          email: userData.email,
          password_hash: hashedPassword,
          birth_date: userData.birth_date && userData.birth_date.trim() !== '' ? userData.birth_date : null,
          responsible_id: userData.responsible_id && userData.responsible_id.trim() !== '' ? userData.responsible_id : null,
          default_role: userData.type === 'Docente' ? (userData.default_role || 'titular') : null,
          force_password_change: userData.force_password_change ?? false,
          last_password_reset: userData.last_password_reset ?? null
        }])
        .select()
        .single();

      if (error) throw error;

      // Se for responsável e tiver estudantes vinculados
      if (userData.type === 'Responsável' && userData.supervised_students?.length) {
        const updates = userData.supervised_students.map(studentId => 
          supabase
            .from('users')
            .update({ responsible_id: newUser.id })
            .eq('id', studentId)
        );
        
        await Promise.all(updates);
      }
      
      toast({
        title: "Usuário criado",
        description: `Usuário ${userData.name} criado com sucesso`,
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

  // Fetch responsibles (users of type "Responsável")
  const fetchResponsibles = async () => {
    const { data, error } = await supabase
      .from('users')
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
      const { data, error } = await supabase
        .from('users')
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
      const { data, error } = await supabase
        .from('users')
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

  // Reset user password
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

      // 2. Buscar o email do usuário
      const { data: user } = await supabase
        .from('users')
        .select('email')
        .eq('id', userId)
        .single();

      if (!user?.email) throw new Error('Usuário não encontrado');

      // 3. Hash da senha
      const hashedPassword = bcrypt.hashSync(tempPassword, 10);

      // 4. Atualizar senha no banco
      const { error } = await supabase
        .from('users')
        .update({
          password_hash: hashedPassword,
          force_password_change: true,
          last_password_reset: new Date().toISOString()
        })
        .eq('id', userId);

      if (error) throw error;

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

  return {
    users,
    totalCount,
    totalPages,
    loading,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
    resetUserPassword,
    fetchResponsibles,
    linkResponsible,
    getMinorStudentsWithoutResponsible,
    getStudentsByResponsible,
    unlinkResponsible,
  };
};
