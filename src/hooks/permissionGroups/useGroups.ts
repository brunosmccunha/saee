import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Group } from '@/types/permissionGroups';
import { UseGroupsReturn } from '@/types/permissionGroupsHelpers';
import { useUserGroup } from '@/context/UserGroupContext';

export const useGroups = (): UseGroupsReturn => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { userGroupId, isGlobalAdmin, loading: contextLoading } = useUserGroup();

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
      console.log('Excluindo grupo:', id);
      
      // Buscar informações do grupo
      const { data: group, error: fetchError } = await supabase
        .from('groups')
        .select('is_protected, name')
        .eq('id', id)
        .single();
      
      if (fetchError) {
        console.error('Erro ao buscar grupo:', fetchError);
        throw fetchError;
      }
      
      // Verificar se usuário é admin da Administração Geral
      const { data: { user } } = await supabase.auth.getUser();
      const { data: isAdminGeral } = await supabase.rpc('is_administracao_geral_admin', {
        user_email: user?.email || ''
      });
      
      // Se o grupo é "Administração Geral", não pode ser excluído (nem mesmo por admins)
      if (group?.name === 'Administração Geral') {
        toast({
          variant: "destructive",
          title: "Grupo protegido",
          description: `O grupo "Administração Geral" não pode ser excluído`,
        });
        return false;
      }
      
      // Se o grupo está protegido E o usuário NÃO é admin da Administração Geral, bloquear
      if (group?.is_protected && !isAdminGeral) {
        toast({
          variant: "destructive",
          title: "Grupo protegido",
          description: `O grupo "${group.name}" não pode ser excluído`,
        });
        return false;
      }
      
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

  // Delete multiple groups
  const deleteMultipleGroups = async (groupIds: string[]) => {
    try {
      // Verificar se usuário é admin da Administração Geral
      const { data: { user } } = await supabase.auth.getUser();
      const { data: isAdminGeral } = await supabase.rpc('is_administracao_geral_admin', {
        user_email: user?.email || ''
      });
      
      // Buscar informações dos grupos
      const { data: groups, error: fetchError } = await supabase
        .from('groups')
        .select('id, is_protected, name')
        .in('id', groupIds);
      
      if (fetchError) throw fetchError;
      
      // Sempre bloquear exclusão do grupo "Administração Geral"
      const adminGeralGroup = groups?.find(g => g.name === 'Administração Geral');
      if (adminGeralGroup) {
        toast({
          variant: "destructive",
          title: "Grupo protegido",
          description: `O grupo "Administração Geral" não pode ser excluído`,
        });
      }
      
      // Filtrar grupos deletáveis
      const deletableIds = groups
        ?.filter(g => {
          // Nunca deletar "Administração Geral"
          if (g.name === 'Administração Geral') return false;
          
          // Se é admin da Administração Geral, pode deletar qualquer outro grupo
          if (isAdminGeral) return true;
          
          // Se não é admin, só pode deletar grupos não protegidos
          return !g.is_protected;
        })
        .map(g => g.id) || [];
      
      // Grupos bloqueados (protegidos + não admin)
      const blockedGroups = groups?.filter(g => 
        g.name === 'Administração Geral' || 
        (g.is_protected && !isAdminGeral)
      ) || [];
      
      // Notificar sobre grupos bloqueados
      if (blockedGroups.length > 0) {
        toast({
          variant: "destructive",
          title: "Grupos protegidos",
          description: `${blockedGroups.length} grupo(s) não podem ser excluídos: ${blockedGroups.map(g => g.name).join(', ')}`,
        });
      }
      
      // Se não há grupos deletáveis, retornar
      if (deletableIds.length === 0) {
        return false;
      }
      
      // Verificar se algum grupo tem perfis
      const { data: profiles, error: checkError } = await supabase
        .from('profiles')
        .select('group_id')
        .in('group_id', deletableIds);
      
      if (checkError) throw checkError;
      
      const groupsWithProfiles = new Set(profiles?.map(p => p.group_id) || []);
      const finalDeletableIds = deletableIds.filter(id => !groupsWithProfiles.has(id));
      
      if (groupsWithProfiles.size > 0) {
        const groupsWithProfilesNames = groups
          ?.filter(g => groupsWithProfiles.has(g.id))
          .map(g => g.name)
          .join(', ');
        
        toast({
          variant: "destructive",
          title: "Grupos com perfis",
          description: `${groupsWithProfiles.size} grupo(s) possuem perfis associados e não podem ser excluídos: ${groupsWithProfilesNames}`,
        });
      }
      
      if (finalDeletableIds.length === 0) {
        return false;
      }
      
      // Deletar grupos
      const { error } = await supabase
        .from('groups')
        .delete()
        .in('id', finalDeletableIds);
      
      if (error) throw error;
      
      toast({
        title: "Grupos excluídos",
        description: `${finalDeletableIds.length} grupo(s) excluído(s) com sucesso`,
      });
      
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
