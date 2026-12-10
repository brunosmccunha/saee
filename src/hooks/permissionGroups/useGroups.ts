import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Group } from '@/types/permissionGroups';
import { UseGroupsReturn } from '@/types/permissionGroupsHelpers';
import { useUserGroup } from '@/context/UserGroupContext';
import { useUnifiedPermissions } from '../useUnifiedPermissions';

export const useGroups = (): UseGroupsReturn => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { userGroupId, isGlobalAdmin, loading: contextLoading } = useUserGroup();
  const { isAdministracaoGeral } = useUnifiedPermissions();

  // Fetch all groups
  const fetchGroups = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('groups')
        .select('id, name, is_protected, created_at, updated_at');
      
      // 🔑 FILTRO PRINCIPAL: Se NÃO é admin global, filtrar por grupo
      if (!isGlobalAdmin && userGroupId) {
        query = query.eq('id', userGroupId);
      }
      
      const { data: groupsData, error } = await query.order('name');

      if (error) throw error;
      
      // Formatar os dados para o tipo Group
      const formattedGroups: Group[] = groupsData?.map(group => ({
        id: group.id,
        name: group.name,
        is_protected: group.is_protected || false,
        created_at: group.created_at,
        updated_at: group.updated_at
      })) || [];
      
      setGroups(formattedGroups);
      console.log('Grupos carregados:', formattedGroups);
    } catch (error: any) {
      console.error('Erro ao carregar grupos:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar grupos",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  // Carregar grupos quando o contexto estiver pronto
  useEffect(() => {
    if (!contextLoading) {
      fetchGroups();
    }
  }, [contextLoading, userGroupId, isGlobalAdmin]);

  // Create a new group
  const createGroup = async (name: string) => {
    try {
      console.log('Criando grupo:', name);
      const { data, error } = await supabase
        .from('groups')
        .insert([{ name }])
        .select();

      if (error) {
        console.error('Erro ao criar grupo:', error);
        throw error;
      }
      
      console.log('Grupo criado:', data);
      toast({
        title: "Grupo criado",
        description: `Grupo ${name} criado com sucesso`,
      });
      
      await fetchGroups();
      return data?.[0] || null;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao criar grupo",
        description: error.message,
      });
      return null;
    }
  };

  // Update a group
  const updateGroup = async (id: string, name: string) => {
    try {
      console.log('Atualizando grupo:', id, name);
      const { data, error } = await supabase
        .from('groups')
        .update({ name, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select();

      if (error) {
        console.error('Erro ao atualizar grupo:', error);
        throw error;
      }
      
      console.log('Grupo atualizado:', data);
      toast({
        title: "Grupo atualizado",
        description: `Grupo ${name} atualizado com sucesso`,
      });
      
      await fetchGroups();
      return data?.[0] || null;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao atualizar grupo",
        description: error.message,
      });
      return null;
    }
  };

  // Create multiple groups
  const createMultipleGroups = async (groupNames: string[]) => {
    try {
      const toInsert = groupNames
        .filter(name => name.trim().length > 0)
        .map(name => ({
          name: name.trim(),
          is_protected: false
        }));
      
      if (toInsert.length === 0) {
        toast({
          variant: "destructive",
          title: "Nenhum grupo válido",
          description: "Forneça pelo menos um nome de grupo válido",
        });
        return false;
      }
      
      const { data, error } = await supabase
        .from('groups')
        .insert(toInsert)
        .select();

      if (error) throw error;
      
      toast({
        title: "Grupos criados",
        description: `${data.length} grupo(s) criado(s) com sucesso`,
      });
      
      await fetchGroups();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao criar grupos",
        description: error.message,
      });
      return false;
    }
  };

  // Delete a group
  const deleteGroup = async (id: string) => {
    try {
      const { error } = await supabase.rpc('delete_permission_group' as any, { p_group_id: id });
      if (error) throw error;

      toast({
        title: "Grupo excluído",
        description: "Grupo excluído com sucesso",
      });
      
      await fetchGroups();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao excluir grupo",
        description: error.message,
      });
      return false;
    }
  };

  // Delete multiple groups
  const deleteMultipleGroups = async (groupIds: string[]) => {
    try {
      let ok = 0;
      const failures: string[] = [];
      for (const id of groupIds) {
        const { error } = await supabase.rpc('delete_permission_group' as any, { p_group_id: id });
        if (error) failures.push(error.message); else ok++;
      }
      if (failures.length > 0) {
        toast({
          variant: "destructive",
          title: `${failures.length} grupo(s) não excluído(s)`,
          description: failures.join(' '),
        });
      }
      if (ok > 0) {
        toast({
          title: "Grupos excluídos",
          description: `${ok} grupo(s) excluído(s) com sucesso`,
        });
      }
      await fetchGroups();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao excluir grupos",
        description: error.message,
      });
      return false;
    }
  };

  return {
    groups,
    loading,
    fetchGroups,
    createGroup,
    createMultipleGroups,
    updateGroup,
    deleteGroup,
    deleteMultipleGroups
  };
};
