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
          student:users!paees_student_id_fkey(id, name)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data && data.length > 0) {
        // Buscar vínculos de estudante para todos os student_ids
        const studentIds = data.map(p => p.student_id);
        const { data: bonds } = await supabase
          .from('user_bonds')
          .select('user_id, identifier')
          .in('user_id', studentIds)
          .eq('type', 'Estudante')
          .eq('active', true);

        // Mapear os bonds aos PAEEs
        const bondsMap = new Map(bonds?.map(b => [b.user_id, b.identifier]) || []);
        const enrichedData = data.map(paee => ({
          ...paee,
          student: {
            ...(paee.student as any),
            identifier: bondsMap.get(paee.student_id) || '-'
          }
        }));

        setPaees(enrichedData);
      } else {
        setPaees([]);
      }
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
