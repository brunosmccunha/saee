
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Group } from '@/types/permissionGroups';
import { UseGroupsReturn } from '@/types/permissionGroupsHelpers';

export const useGroups = (): UseGroupsReturn => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Fetch all groups
  const fetchGroups = async () => {
    setLoading(true);
    try {
      const { data: groupsData, error } = await supabase
        .from('groups')
        .select('*')
        .order('name');

      if (error) throw error;
      
      // Formatar os dados para o tipo Group
      const formattedGroups: Group[] = groupsData?.map(group => ({
        id: group.id,
        name: group.name,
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

  // Delete a group
  const deleteGroup = async (id: string) => {
    try {
      console.log('Excluindo grupo:', id);
      
      // Check if group has profiles
      const { data: profiles, error: checkError } = await supabase
        .from('profiles')
        .select('id')
        .eq('group_id', id);
      
      if (checkError) {
        console.error('Erro ao verificar perfis do grupo:', checkError);
        throw checkError;
      }
      
      if (profiles && profiles.length > 0) {
        toast({
          variant: "destructive",
          title: "Grupo possui perfis",
          description: `O grupo possui ${profiles.length} perfil(is) associado(s). Remova os perfis antes de excluir o grupo.`,
        });
        return false;
      }

      const { error } = await supabase
        .from('groups')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Erro ao excluir grupo:', error);
        throw error;
      }
      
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

  return {
    groups,
    loading,
    fetchGroups,
    createGroup,
    updateGroup,
    deleteGroup
  };
};
