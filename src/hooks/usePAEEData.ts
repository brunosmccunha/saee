import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface PAEEData {
  id: string;
  student_name: string;
  group_name: string;
}

export const usePAEEData = (paeeId: string) => {
  const [paeeData, setPaeeData] = useState<PAEEData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPAEEData = async () => {
      if (!paeeId) return;

      try {
        const { data, error } = await supabase
          .from('paees')
          .select(`
            id,
            student:users!paees_student_id_fkey(
              name
            ),
            group:groups!paees_group_id_fkey(
              name
            )
          `)
          .eq('id', paeeId)
          .maybeSingle();

        if (error) {
          console.error('Erro na query do PAEE:', error);
          throw error;
        }

        if (!data) {
          throw new Error('PAEE não encontrado');
        }

        const student = data.student as any;
        const group = data.group as any;

        setPaeeData({
          id: data.id,
          student_name: student?.name || 'Nome não disponível',
          group_name: group?.name || 'Grupo não disponível'
        });
      } catch (err: any) {
        console.error('Erro ao buscar dados do PAEE:', err);
        setError(err.message || 'Erro desconhecido ao carregar dados do PAEE');
      } finally {
        setLoading(false);
      }
    };

    fetchPAEEData();
  }, [paeeId]);

  return { paeeData, loading, error };
};
