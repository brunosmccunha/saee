import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { PEIDiscipline } from '@/types/peiTypes';

export const usePEIDisciplines = (peiId: string) => {
  const [disciplines, setDisciplines] = useState<PEIDiscipline[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  
  const fetchDisciplines = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('pei_disciplines')
        .select(`
          *,
          discipline:disciplines(id, name, code)
        `)
        .eq('pei_id', peiId);
      
      if (error) throw error;
      setDisciplines(data || []);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar disciplinas",
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  }, [peiId, toast]);
  
  const saveDisciplines = useCallback(async (disciplineIds: string[]) => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      const { data: userRecord } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user?.email)
        .single();

      // Deletar disciplinas não selecionadas
      if (disciplineIds.length > 0) {
        await supabase
          .from('pei_disciplines')
          .delete()
          .eq('pei_id', peiId)
          .not('discipline_id', 'in', `(${disciplineIds.join(',')})`);
      } else {
        await supabase
          .from('pei_disciplines')
          .delete()
          .eq('pei_id', peiId);
      }
      
      // Inserir novas disciplinas
      if (disciplineIds.length > 0) {
        const newDisciplines = disciplineIds.map(disciplineId => ({
          pei_id: peiId,
          discipline_id: disciplineId,
          created_by: userRecord?.id
        }));
        
        await supabase
          .from('pei_disciplines')
          .upsert(newDisciplines, { onConflict: 'pei_id,discipline_id' });
      }
      
      toast({
        title: "Disciplinas salvas com sucesso",
        description: "Os PEAs serão criados automaticamente."
      });
      
      // Criar PEAs automaticamente para cada disciplina
      await createPEAsForDisciplines(disciplineIds);
      
      fetchDisciplines();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao salvar disciplinas",
        description: error.message
      });
      return false;
    }
  }, [peiId, toast, fetchDisciplines]);
  
  const createPEAsForDisciplines = async (disciplineIds: string[]) => {
    if (disciplineIds.length === 0) return;
    
    try {
      // Buscar professores das disciplinas
      const { data: userDisciplines } = await supabase
        .from('user_disciplines')
        .select('discipline_id, user_id')
        .in('discipline_id', disciplineIds)
        .eq('role', 'titular');
      
      if (!userDisciplines) return;
      
      // Buscar pei_disciplines
      const { data: peiDisciplines } = await supabase
        .from('pei_disciplines')
        .select('id, discipline_id')
        .eq('pei_id', peiId);
      
      if (!peiDisciplines) return;
      
      // Criar PEAs
      const peasToCreate = peiDisciplines.map(pd => {
        const teacher = userDisciplines.find(ud => ud.discipline_id === pd.discipline_id);
        return {
          pei_discipline_id: pd.id,
          teacher_id: teacher?.user_id,
          status: 'Pendente'
        };
      }).filter(pea => pea.teacher_id); // Só criar se tiver professor
      
      if (peasToCreate.length > 0) {
        await supabase.from('peas').insert(peasToCreate);
      }
    } catch (error: any) {
      console.error('Erro ao criar PEAs:', error);
    }
  };
  
  return {
    disciplines,
    loading,
    fetchDisciplines,
    saveDisciplines
  };
};
