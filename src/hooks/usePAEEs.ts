import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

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

export const usePAEEs = () => {
  const [paees, setPaees] = useState<PAEE[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchPAEEs = async () => {
    try {
      setLoading(true);
      // OTIMIZADO: Single JOIN query ao invés de N+1 (busca PAEEs + vínculos em uma única query)
      const { data, error } = await supabase
        .from('paees')
        .select(`
          id,
          group_id,
          student_id,
          status,
          created_at,
          updated_at,
          created_by,
          student:users!paees_student_id_fkey(
            id, 
            name,
            bonds:user_bonds!user_bonds_user_id_fkey(identifier, active, type)
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Enriquecer dados com identifier do vínculo ativo de estudante
      const enrichedData = (data || []).map(paee => {
        const activeBond = (paee.student as any)?.bonds?.find(
          (b: any) => b.type === 'Estudante' && b.active === true
        );
        
        return {
          ...paee,
          student: {
            ...(paee.student as any),
            identifier: activeBond?.identifier || '-',
            // Remover bonds do objeto final para não carregar dados extras
            bonds: undefined
          }
        };
      });

      setPaees(enrichedData);
    } catch (error) {
      console.error('Erro ao buscar PAEEs:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar os PAEEs.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const deletePAEE = async (id: string) => {
    try {
      const { error } = await supabase
        .from('paees')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: 'Sucesso',
        description: 'PAEE excluído com sucesso.',
      });

      fetchPAEEs();
      return true;
    } catch (error) {
      console.error('Erro ao excluir PAEE:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível excluir o PAEE.',
        variant: 'destructive',
      });
      return false;
    }
  };

  useEffect(() => {
    fetchPAEEs();
  }, []);

  return {
    paees,
    loading,
    fetchPAEEs,
    deletePAEE,
  };
};
