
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
      setGroups(groupsData || []);
    } catch (error: any) {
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
      const { data, error } = await supabase
        .from('groups')
        .insert([{ name }])
        .select();

      if (error) throw error;
      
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

  return {
    groups,
    loading,
    fetchGroups,
    createGroup
  };
};
