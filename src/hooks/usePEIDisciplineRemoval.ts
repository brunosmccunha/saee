import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface PEARAIInfo {
  disciplineId: string;
  disciplineName: string;
  hasPEA: boolean;
  peaId?: string;
  peaStatus?: string;
  peaTeacherId?: string;
  peaTeacherName?: string;
  peaData?: any;
  hasRAI: boolean;
  raiId?: string;
  raiStatus?: string;
  raiData?: any;
}

export const usePEIDisciplineRemoval = () => {
  const [checking, setChecking] = useState(false);
  const [removing, setRemoving] = useState(false);
  const { toast } = useToast();

  const checkPEARAIBeforeRemoval = async (
    peiId: string,
    disciplineIds: string[]
  ): Promise<PEARAIInfo[]> => {
    setChecking(true);
    try {
      const { data: peiDisciplines, error: pdError } = await supabase
        .from('pei_disciplines')
        .select('id, discipline_id, discipline:disciplines(name)')
        .eq('pei_id', peiId)
        .in('discipline_id', disciplineIds);

      if (pdError) throw pdError;

      const infoList: PEARAIInfo[] = [];

      for (const pd of peiDisciplines || []) {
        const { data: pea, error: peaError } = await supabase
          .from('peas')
          .select(`
            id, 
            status,
            teacher_id,
            teacher:users!teacher_id(name),
            pea_modules(module_data)
          `)
          .eq('pei_discipline_id', pd.id)
          .maybeSingle();

        if (peaError) throw peaError;

        let raiInfo: Partial<PEARAIInfo> = { hasRAI: false };

        if (pea) {
          const { data: rai, error: raiError } = await supabase
            .from('rais')
            .select(`
              id,
              status,
              rai_modules(module_data)
            `)
            .eq('pea_id', pea.id)
            .maybeSingle();

          if (raiError) throw raiError;

          if (rai) {
            raiInfo = {
              hasRAI: true,
              raiId: rai.id,
              raiStatus: rai.status,
              raiData: rai.rai_modules
            };
          }
        }

        infoList.push({
          disciplineId: pd.discipline_id,
          disciplineName: (pd.discipline as any)?.name || 'N/A',
          hasPEA: !!pea,
          peaId: pea?.id,
          peaStatus: pea?.status,
          peaTeacherId: pea?.teacher_id,
          peaTeacherName: (pea?.teacher as any)?.name,
          peaData: pea?.pea_modules,
          hasRAI: raiInfo.hasRAI || false,
          raiId: raiInfo.raiId,
          raiStatus: raiInfo.raiStatus,
          raiData: raiInfo.raiData
        });
      }

      return infoList;
    } catch (error: any) {
      console.error('[usePEIDisciplineRemoval] Error checking:', error);
      toast({
        variant: 'destructive',
        title: 'Erro ao verificar disciplinas',
        description: error.message
      });
      return [];
    } finally {
      setChecking(false);
    }
  };

  const logRemovalAndExecute = async (
    peiId: string,
    removalInfo: PEARAIInfo[],
    removalReason: string
  ) => {
    setRemoving(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const { data: currentUser } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user?.email)
        .single();

      if (!currentUser) throw new Error('Usuário não encontrado');

      for (const info of removalInfo.filter(i => i.hasPEA || i.hasRAI)) {
        const { error: logError } = await supabase
          .from('pei_discipline_removal_log')
          .insert({
            pei_id: peiId,
            removed_by: currentUser.id,
            removal_reason: removalReason,
            discipline_id: info.disciplineId,
            discipline_name: info.disciplineName,
            had_pea: info.hasPEA,
            pea_id: info.peaId,
            pea_status: info.peaStatus,
            pea_teacher_id: info.peaTeacherId,
            pea_teacher_name: info.peaTeacherName,
            pea_data: info.peaData,
            had_rai: info.hasRAI,
            rai_id: info.raiId,
            rai_status: info.raiStatus,
            rai_data: info.raiData
          });

        if (logError) {
          console.error('[usePEIDisciplineRemoval] Error logging:', logError);
        }
      }

      return true;
    } catch (error: any) {
      console.error('[usePEIDisciplineRemoval] Error logging removal:', error);
      toast({
        variant: 'destructive',
        title: 'Erro ao registrar remoção',
        description: error.message
      });
      return false;
    } finally {
      setRemoving(false);
    }
  };

  return {
    checkPEARAIBeforeRemoval,
    logRemovalAndExecute,
    checking,
    removing
  };
};
