import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface AuthorizationHistoryEntry {
  id: string;
  paee_id: string;
  authorized_by: string;
  authorization_date: string;
  authorized: boolean;
  authorizer_was_minor: boolean;
  authorizer_age_at_time: number;
  authorizer_type: 'student' | 'responsible';
  notes?: string;
  authorizer_name?: string;
}

export const useAuthorizationHistory = (paeeId: string) => {
  const [history, setHistory] = useState<AuthorizationHistoryEntry[]>([]);
  const [requiresReauth, setRequiresReauth] = useState(false);
  const [currentAge, setCurrentAge] = useState<number | null>(null);
  const [studentBirthDate, setStudentBirthDate] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const calculateAge = useCallback((birthDate: string): number => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  }, []);

  const fetchHistory = useCallback(async () => {
    if (!paeeId) return;

    setLoading(true);
    try {
      // Buscar histórico de autorizações
      const { data: authHistory, error: historyError } = await supabase
        .from('paee_authorization_history')
        .select('*, users!paee_authorization_history_authorized_by_fkey(name)')
        .eq('paee_id', paeeId)
        .order('authorization_date', { ascending: false });

      if (historyError) throw historyError;

      // Buscar informações do PAEE e estudante
      const { data: paeeData, error: paeeError } = await supabase
        .from('paees')
        .select('student_id, requires_reauthorization, users!paees_student_id_fkey(birth_date)')
        .eq('id', paeeId)
        .single();

      if (paeeError) throw paeeError;

      // Processar histórico
      const processedHistory = (authHistory || []).map((entry: any) => ({
        ...entry,
        authorizer_name: entry.users?.name || 'Usuário desconhecido'
      }));

      setHistory(processedHistory);
      setRequiresReauth(paeeData?.requires_reauthorization || false);

      // Calcular idade atual
      if (paeeData?.users?.birth_date) {
        const birthDate = paeeData.users.birth_date;
        setStudentBirthDate(birthDate);
        setCurrentAge(calculateAge(birthDate));
      }
    } catch (error: any) {
      console.error('Erro ao buscar histórico:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar histórico",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  }, [paeeId, calculateAge, toast]);

  const checkMajorityTransition = useCallback((): {
    recentlyBecameAdult: boolean;
    daysSinceMajority: number;
  } => {
    if (!studentBirthDate || currentAge === null) {
      return { recentlyBecameAdult: false, daysSinceMajority: 0 };
    }

    const birthDate = new Date(studentBirthDate);
    const majorityDate = new Date(birthDate);
    majorityDate.setFullYear(majorityDate.getFullYear() + 18);
    
    const today = new Date();
    const daysSinceMajority = Math.floor(
      (today.getTime() - majorityDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    const recentlyBecameAdult = currentAge >= 18 && daysSinceMajority >= 0 && daysSinceMajority <= 365;

    return { recentlyBecameAdult, daysSinceMajority };
  }, [studentBirthDate, currentAge]);

  const addAuthorization = async (authData: {
    authorized: boolean;
    notes?: string;
    authorizer_type: 'student' | 'responsible';
  }) => {
    if (!paeeId || currentAge === null) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Dados insuficientes para autorização",
      });
      return false;
    }

    try {
      // Buscar ID do usuário atual
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const { data: userData } = await supabase
        .from('users')
        .select('id')
        .eq('email', user.email)
        .single();

      if (!userData) throw new Error('Usuário não encontrado');

      // Inserir no histórico
      const { error: historyError } = await supabase
        .from('paee_authorization_history')
        .insert({
          paee_id: paeeId,
          authorized_by: userData.id,
          authorized: authData.authorized,
          authorizer_was_minor: currentAge < 18,
          authorizer_age_at_time: currentAge,
          authorizer_type: authData.authorizer_type,
          notes: authData.notes,
        });

      if (historyError) throw historyError;

      // FASE 6: Se autorizado, marcar módulo 2 como completo
      if (authData.authorized) {
        const { error: moduleError } = await supabase
          .from('paee_modules')
          .upsert({
            paee_id: paeeId,
            module_number: 2,
            module_data: authData,
            completed: true
          }, {
            onConflict: 'paee_id,module_number'
          });

        if (moduleError) {
          console.error('Erro ao marcar módulo 2 como completo:', moduleError);
        }
      }

      // Atualizar status do PAEE
      const newStatus = authData.authorized ? 'authorized' : 'denied';
      const { error: updateError } = await supabase
        .from('paees')
        .update({
          authorization_status: newStatus,
          last_authorization_change: new Date().toISOString(),
          status: authData.authorized ? 'Autorizado' : 'Não autorizado',
          requires_reauthorization: false,
        })
        .eq('id', paeeId);

      if (updateError) throw updateError;

      toast({
        title: "Autorização registrada",
        description: authData.authorized 
          ? "PAEE autorizado com sucesso" 
          : "Autorização negada registrada",
      });

      // Recarregar histórico
      await fetchHistory();
      return true;
    } catch (error: any) {
      console.error('Erro ao adicionar autorização:', error);
      toast({
        variant: "destructive",
        title: "Erro ao registrar autorização",
        description: error.message,
      });
      return false;
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return {
    history,
    requiresReauth,
    currentAge,
    studentBirthDate,
    loading,
    fetchHistory,
    checkMajorityTransition,
    addAuthorization,
  };
};
