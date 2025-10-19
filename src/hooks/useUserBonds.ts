import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { UserBond } from '@/types/userBonds';
import { useToast } from '@/hooks/use-toast';

export const useUserBonds = (userId: string | null) => {
  const [bonds, setBonds] = useState<UserBond[]>([]);
  const [activeBond, setActiveBond] = useState<UserBond | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchBonds = async () => {
    if (!userId) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('user_bonds')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setBonds(data || []);
      const active = data?.find(b => b.active) || null;
      setActiveBond(active);
    } catch (error: any) {
      console.error('Erro ao buscar vínculos:', error);
      toast({
        variant: 'destructive',
        title: 'Erro ao carregar vínculos',
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const switchBond = async (bondId: string) => {
    if (!userId) return false;

    try {
      const { data, error } = await supabase.rpc('switch_user_bond', {
        p_user_id: userId,
        p_bond_id: bondId
      });

      if (error) throw error;

      toast({
        title: 'Vínculo alterado',
        description: 'Seu vínculo ativo foi alterado com sucesso.',
      });

      // Recarregar vínculos
      await fetchBonds();
      
      // Recarregar a página para atualizar permissões
      setTimeout(() => {
        window.location.reload();
      }, 500);

      return true;
    } catch (error: any) {
      console.error('Erro ao trocar vínculo:', error);
      toast({
        variant: 'destructive',
        title: 'Erro ao trocar vínculo',
        description: error.message,
      });
      return false;
    }
  };

  const addBond = async (type: string, identifier: string) => {
    if (!userId) return false;

    try {
      const { error } = await supabase
        .from('user_bonds')
        .insert({
          user_id: userId,
          type,
          identifier,
          active: false // Novo vínculo não fica ativo automaticamente
        });

      if (error) throw error;

      toast({
        title: 'Vínculo adicionado',
        description: `Vínculo ${type} - ${identifier} adicionado com sucesso.`,
      });

      await fetchBonds();
      return true;
    } catch (error: any) {
      console.error('Erro ao adicionar vínculo:', error);
      toast({
        variant: 'destructive',
        title: 'Erro ao adicionar vínculo',
        description: error.message,
      });
      return false;
    }
  };

  const updateBond = async (bondId: string, type: string, identifier: string) => {
    try {
      const { error } = await supabase
        .from('user_bonds')
        .update({ 
          type, 
          identifier, 
          updated_at: new Date().toISOString() 
        })
        .eq('id', bondId);

      if (error) throw error;

      toast({
        title: 'Vínculo atualizado',
        description: 'O vínculo foi atualizado com sucesso.',
      });

      await fetchBonds();
      return true;
    } catch (error: any) {
      console.error('Erro ao atualizar vínculo:', error);
      toast({
        variant: 'destructive',
        title: 'Erro ao atualizar vínculo',
        description: error.message,
      });
      return false;
    }
  };

  const deactivateBond = async (bondId: string) => {
    try {
      const { error } = await supabase
        .from('user_bonds')
        .update({ active: false })
        .eq('id', bondId);

      if (error) throw error;

      toast({
        title: 'Vínculo desativado',
        description: 'O vínculo foi desativado com sucesso.',
      });

      await fetchBonds();
      return true;
    } catch (error: any) {
      console.error('Erro ao desativar vínculo:', error);
      toast({
        variant: 'destructive',
        title: 'Erro ao desativar vínculo',
        description: error.message,
      });
      return false;
    }
  };

  const removeBond = async (bondId: string) => {
    try {
      const { error } = await supabase
        .from('user_bonds')
        .delete()
        .eq('id', bondId);

      if (error) throw error;

      toast({
        title: 'Vínculo removido',
        description: 'Vínculo removido com sucesso.',
      });

      await fetchBonds();
      return true;
    } catch (error: any) {
      console.error('Erro ao remover vínculo:', error);
      toast({
        variant: 'destructive',
        title: 'Erro ao remover vínculo',
        description: error.message,
      });
      return false;
    }
  };

  useEffect(() => {
    if (userId) {
      fetchBonds();
    }
  }, [userId]);

  return {
    bonds,
    activeBond,
    loading,
    fetchBonds,
    switchBond,
    addBond,
    updateBond,
    deactivateBond,
    removeBond
  };
};
