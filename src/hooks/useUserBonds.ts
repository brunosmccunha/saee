import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { UserBond } from '@/types/userBonds';
import { useToast } from '@/hooks/use-toast';

export const useUserBonds = (userId: string | null) => {
  const [bonds, setBonds] = useState<UserBond[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchBonds = async () => {
    if (!userId) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('user_bonds')
        .select(`
          *,
          course_period:course_periods(
            id,
            period_number,
            period_type,
            course:courses(id, name, turnos)
          )
        `)
        .eq('user_id', userId)
        .order('active', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Check if each bond is in use
      const bondsWithUsageInfo = await Promise.all(
        (data || []).map(async (bond) => {
          const { data: isInUse } = await supabase.rpc('bond_is_in_use', {
            p_user_id: userId,
            p_bond_type: bond.type,
            p_bond_identifier: bond.identifier
          });
          
          return {
            ...bond,
            is_in_use: isInUse || false
          } as UserBond;
        })
      );

      setBonds(bondsWithUsageInfo);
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


  const addBond = async (
    type: string, 
    identifier: string, 
    coursePeriodId?: string, 
    turno?: string, 
    schoolYear?: number
  ) => {
    if (!userId) return false;

    try {
      const { error } = await supabase
        .from('user_bonds')
        .insert({
          user_id: userId,
          type,
          identifier,
          active: true,
          course_period_id: coursePeriodId,
          turno,
          school_year: schoolYear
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

  const updateBond = async (
    bondId: string, 
    type: string, 
    identifier: string,
    coursePeriodId?: string,
    turno?: string,
    schoolYear?: number
  ) => {
    try {
      const { error } = await supabase
        .from('user_bonds')
        .update({ 
          type, 
          identifier,
          course_period_id: coursePeriodId,
          turno,
          school_year: schoolYear,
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
        description: 'O vínculo foi ocultado mas mantido para histórico.',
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
    const bond = bonds.find(b => b.id === bondId);
    
    if (bond?.is_in_use) {
      toast({
        variant: 'destructive',
        title: 'Não é possível excluir',
        description: 'Este vínculo está em uso. Use "Desativar" ao invés de excluir.',
      });
      return false;
    }
    
    try {
      const { error } = await supabase
        .from('user_bonds')
        .delete()
        .eq('id', bondId);

      if (error) throw error;

      toast({
        title: 'Vínculo removido',
        description: 'Vínculo removido permanentemente.',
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

  const reactivateBond = async (bondId: string) => {
    try {
      const { error } = await supabase
        .from('user_bonds')
        .update({ active: true })
        .eq('id', bondId);

      if (error) throw error;

      toast({
        title: 'Vínculo reativado',
        description: 'O vínculo foi reativado com sucesso.',
      });

      await fetchBonds();
      return true;
    } catch (error: any) {
      console.error('Erro ao reativar vínculo:', error);
      toast({
        variant: 'destructive',
        title: 'Erro ao reativar vínculo',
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
    loading,
    fetchBonds,
    addBond,
    updateBond,
    deactivateBond,
    removeBond,
    reactivateBond
  };
};
