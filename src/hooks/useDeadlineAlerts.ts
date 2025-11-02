import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface DeadlineAlert {
  id: string;
  tipo: 'PEI' | 'PEA' | 'RAI';
  registro_id: string;
  prazo_vencimento: string;
  status: string;
  responsavel_id: string;
  coordenador_id: string;
  dias_ate_vencimento: number;
  criado_em: string;
  atualizado_em: string;
  estudante?: {
    id: string;
    name: string;
    identifier: string;
  };
  curso?: string;
  periodo?: string;
  turno?: string;
  disciplina?: string;
  responsavel?: {
    id: string;
    name: string;
  };
}

export const useDeadlineAlerts = () => {
  const [alerts, setAlerts] = useState<DeadlineAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      
      const { data: userData } = await supabase.auth.getUser();
      const { data: userRecord } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user?.email)
        .single();

      if (!userRecord) return;

      const { data: alertsData, error } = await supabase
        .from('deadline_alerts')
        .select('*')
        .in('status', ['pendente', 'alertado', 'vencido'])
        .order('prazo_vencimento', { ascending: true });

      if (error) throw error;

      const enrichedAlerts = await Promise.all(
        (alertsData || []).map(async (alert) => {
          let enriched: any = { ...alert };

          if (alert.tipo === 'PEI') {
            const { data: pei } = await supabase
              .from('peis')
              .select(`
                *,
                paee:paees!peis_paee_id_fkey(
                  student:users!paees_student_id_fkey(id, name)
                ),
                course_period:course_periods!peis_course_period_id_fkey(
                  period_number,
                  period_type,
                  course:courses(name)
                )
              `)
              .eq('id', alert.registro_id)
              .single();

            if (pei && !('code' in pei)) {
              enriched.estudante = pei.paee?.student;
              enriched.curso = pei.course_period?.course?.name;
              enriched.periodo = `${pei.course_period?.period_number}º ${pei.course_period?.period_type === 'year' ? 'Ano' : 'Período'}`;
              enriched.turno = pei.turno;
            }
          } else if (alert.tipo === 'PEA') {
            const { data: pea } = await supabase
              .from('peas')
              .select(`
                *,
                teacher:users!peas_teacher_id_fkey(id, name),
                pei_discipline:pei_disciplines(
                  pei:peis!pei_disciplines_pei_id_fkey(
                    turno,
                    paee:paees!peis_paee_id_fkey(
                      student:users!paees_student_id_fkey(id, name)
                    ),
                    course_period:course_periods!peis_course_period_id_fkey(
                      period_number,
                      period_type,
                      course:courses(name)
                    )
                  ),
                  discipline:disciplines(name)
                )
              `)
              .eq('id', alert.registro_id)
              .single();

            if (pea && !('code' in pea)) {
              enriched.estudante = pea.pei_discipline?.pei?.paee?.student;
              enriched.curso = pea.pei_discipline?.pei?.course_period?.course?.name;
              enriched.periodo = `${pea.pei_discipline?.pei?.course_period?.period_number}º ${pea.pei_discipline?.pei?.course_period?.period_type === 'year' ? 'Ano' : 'Período'}`;
              enriched.turno = pea.pei_discipline?.pei?.turno;
              enriched.disciplina = pea.pei_discipline?.discipline?.name;
              enriched.responsavel = pea.teacher;
            }
          } else if (alert.tipo === 'RAI') {
            const { data: rai } = await supabase
              .from('rais')
              .select(`
                *,
                pea:peas(
                  teacher:users!peas_teacher_id_fkey(id, name),
                  pei_discipline:pei_disciplines(
                    pei:peis!pei_disciplines_pei_id_fkey(
                      turno,
                      paee:paees!peis_paee_id_fkey(
                        student:users!paees_student_id_fkey(id, name)
                      ),
                      course_period:course_periods!peis_course_period_id_fkey(
                        period_number,
                        period_type,
                        course:courses(name)
                      )
                    ),
                    discipline:disciplines(name)
                  )
                )
              `)
              .eq('id', alert.registro_id)
              .single();

            if (rai && !('code' in rai)) {
              enriched.estudante = rai.pea?.pei_discipline?.pei?.paee?.student;
              enriched.curso = rai.pea?.pei_discipline?.pei?.course_period?.course?.name;
              enriched.periodo = `${rai.pea?.pei_discipline?.pei?.course_period?.period_number}º ${rai.pea?.pei_discipline?.pei?.course_period?.period_type === 'year' ? 'Ano' : 'Período'}`;
              enriched.turno = rai.pea?.pei_discipline?.pei?.turno;
              enriched.disciplina = rai.pea?.pei_discipline?.discipline?.name;
              enriched.responsavel = rai.pea?.teacher;
            }
          }

          if (!enriched.responsavel && alert.responsavel_id) {
            const { data: respData } = await supabase
              .from('users')
              .select('id, name')
              .eq('id', alert.responsavel_id)
              .single();
            enriched.responsavel = respData;
          }

          return enriched as DeadlineAlert;
        })
      );

      // Buscar identifiers dos estudantes de user_bonds
      const studentIds = enrichedAlerts
        .map(alert => alert.estudante?.id)
        .filter(Boolean) as string[];
      
      if (studentIds.length > 0) {
        const { data: bondsData } = await supabase
          .from('user_bonds')
          .select('user_id, identifier')
          .in('user_id', studentIds)
          .eq('type', 'Estudante')
          .eq('active', true);
        
        const identifierMap = new Map(
          (bondsData || []).map(bond => [bond.user_id, bond.identifier])
        );
        
        enrichedAlerts.forEach(alert => {
          if (alert.estudante?.id) {
            const identifier = identifierMap.get(alert.estudante.id);
            if (identifier && !alert.estudante.identifier) {
              alert.estudante.identifier = identifier;
            }
          }
        });
      }

      setAlerts(enrichedAlerts);
    } catch (error: any) {
      console.error('Erro ao carregar alertas:', error);
      toast({
        variant: 'destructive',
        title: 'Erro ao carregar alertas',
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const urgentes = alerts.filter(a => a.dias_ate_vencimento >= 0 && a.dias_ate_vencimento <= 3).length;
  const vencidos = alerts.filter(a => a.dias_ate_vencimento < 0).length;

  return {
    alerts,
    loading,
    urgentes,
    vencidos,
    refetch: fetchAlerts
  };
};
