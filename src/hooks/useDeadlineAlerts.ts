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

      // OTIMIZADO: Agrupar alertas por tipo e buscar em batch
      const peiAlerts = (alertsData || []).filter(a => a.tipo === 'PEI');
      const peaAlerts = (alertsData || []).filter(a => a.tipo === 'PEA');
      const raiAlerts = (alertsData || []).filter(a => a.tipo === 'RAI');

      // Maps para lookup rápido
      const peiMap = new Map();
      const peaMap = new Map();
      const raiMap = new Map();
      const responsibleMap = new Map();

      // Buscar todos os PEIs de uma vez
      if (peiAlerts.length > 0) {
        const peiIds = peiAlerts.map(a => a.registro_id);
        const { data: peis } = await supabase
          .from('peis')
          .select(`
            id,
            turno,
            paee:paees!peis_paee_id_fkey(
              student:users!paees_student_id_fkey(id, name)
            ),
            course_period:course_periods!peis_course_period_id_fkey(
              period_number,
              period_type,
              course:courses(name)
            )
          `)
          .in('id', peiIds);
        
        peis?.forEach(pei => peiMap.set(pei.id, pei));
      }

      // Buscar todos os PEAs de uma vez
      if (peaAlerts.length > 0) {
        const peaIds = peaAlerts.map(a => a.registro_id);
        const { data: peas } = await supabase
          .from('peas')
          .select(`
            id,
            teacher:users!peas_teacher_id_fkey(id, name),
            pei_discipline:pei_disciplines(
              discipline_id,
              pei:peis!pei_disciplines_pei_id_fkey(
                turno,
                course_id,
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
          .in('id', peaIds);
        
        // Buscar os course_periods das disciplinas
        const disciplineIds = (peas || [])
          .map(p => p.pei_discipline?.discipline_id)
          .filter(Boolean);
        
        let disciplinePeriodMap = new Map();
        if (disciplineIds.length > 0) {
          const { data: courseDisciplines } = await supabase
            .from('course_disciplines')
            .select(`
              discipline_id,
              course_period:course_periods(
                period_number,
                period_type
              )
            `)
            .in('discipline_id', disciplineIds);
          
          courseDisciplines?.forEach(cd => {
            disciplinePeriodMap.set(cd.discipline_id, cd.course_period);
          });
        }
        
        peas?.forEach(pea => {
          const disciplinePeriod = disciplinePeriodMap.get(pea.pei_discipline?.discipline_id);
          (pea as any).discipline_period = disciplinePeriod;
          peaMap.set(pea.id, pea);
        });
      }

      // Buscar todos os RAIs de uma vez
      if (raiAlerts.length > 0) {
        const raiIds = raiAlerts.map(a => a.registro_id);
        const { data: rais } = await supabase
          .from('rais')
          .select(`
            id,
            pea:peas(
              teacher:users!peas_teacher_id_fkey(id, name),
              pei_discipline:pei_disciplines(
                discipline_id,
                pei:peis!pei_disciplines_pei_id_fkey(
                  turno,
                  course_id,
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
          .in('id', raiIds);
        
        // Buscar os course_periods das disciplinas dos RAIs
        const raiDisciplineIds = (rais || [])
          .map(r => r.pea?.pei_discipline?.discipline_id)
          .filter(Boolean);
        
        let raiDisciplinePeriodMap = new Map();
        if (raiDisciplineIds.length > 0) {
          const { data: courseDisciplines } = await supabase
            .from('course_disciplines')
            .select(`
              discipline_id,
              course_period:course_periods(
                period_number,
                period_type
              )
            `)
            .in('discipline_id', raiDisciplineIds);
          
          courseDisciplines?.forEach(cd => {
            raiDisciplinePeriodMap.set(cd.discipline_id, cd.course_period);
          });
        }
        
        rais?.forEach(rai => {
          const disciplinePeriod = raiDisciplinePeriodMap.get(rai.pea?.pei_discipline?.discipline_id);
          (rai as any).discipline_period = disciplinePeriod;
          raiMap.set(rai.id, rai);
        });
      }

      // Buscar curso das disciplinas para PEAs e RAIs
      const allCourseIds = new Set<string>();
      peaMap.forEach(pea => {
        if (pea.pei_discipline?.pei?.course_id) {
          allCourseIds.add(pea.pei_discipline.pei.course_id);
        }
      });
      raiMap.forEach(rai => {
        if (rai.pea?.pei_discipline?.pei?.course_id) {
          allCourseIds.add(rai.pea.pei_discipline.pei.course_id);
        }
      });

      let courseMap = new Map();
      if (allCourseIds.size > 0) {
        const { data: courses } = await supabase
          .from('courses')
          .select('id, name')
          .in('id', Array.from(allCourseIds));
        
        courses?.forEach(c => courseMap.set(c.id, c));
      }

      // Buscar todos os responsáveis de uma vez
      const responsibleIds = [...new Set((alertsData || []).map(a => a.responsavel_id).filter(Boolean))];
      if (responsibleIds.length > 0) {
        const { data: responsibles } = await supabase
          .from('users')
          .select('id, name')
          .in('id', responsibleIds);
        
        responsibles?.forEach(r => responsibleMap.set(r.id, r));
      }

      // Enriquecer alertas usando os maps
      const enrichedAlerts = (alertsData || []).map((alert) => {
        let enriched: any = { ...alert };

        if (alert.tipo === 'PEI') {
          const pei = peiMap.get(alert.registro_id);
          if (pei && !('code' in pei)) {
            enriched.estudante = pei.paee?.student;
            enriched.curso = pei.course_period?.course?.name;
            enriched.periodo = pei.course_period 
              ? `${pei.course_period.period_number}º ${pei.course_period.period_type === 'year' ? 'Ano' : 'Período'}`
              : 'Geral';
            enriched.turno = pei.turno;
          }
        } else if (alert.tipo === 'PEA') {
          const pea = peaMap.get(alert.registro_id);
          if (pea && !('code' in pea)) {
            const disciplinePeriod = (pea as any).discipline_period;
            const courseId = pea.pei_discipline?.pei?.course_id;
            const course = courseMap.get(courseId);
            
            enriched.estudante = pea.pei_discipline?.pei?.paee?.student;
            enriched.curso = course?.name;
            enriched.periodo = disciplinePeriod 
              ? `${disciplinePeriod.period_number}º ${disciplinePeriod.period_type === 'year' ? 'Ano' : 'Período'}`
              : 'N/A';
            enriched.turno = pea.pei_discipline?.pei?.turno;
            enriched.disciplina = pea.pei_discipline?.discipline?.name;
            enriched.responsavel = pea.teacher;
          }
        } else if (alert.tipo === 'RAI') {
          const rai = raiMap.get(alert.registro_id);
          if (rai && !('code' in rai)) {
            const disciplinePeriod = (rai as any).discipline_period;
            const courseId = rai.pea?.pei_discipline?.pei?.course_id;
            const course = courseMap.get(courseId);
            
            enriched.estudante = rai.pea?.pei_discipline?.pei?.paee?.student;
            enriched.curso = course?.name;
            enriched.periodo = disciplinePeriod 
              ? `${disciplinePeriod.period_number}º ${disciplinePeriod.period_type === 'year' ? 'Ano' : 'Período'}`
              : 'N/A';
            enriched.turno = rai.pea?.pei_discipline?.pei?.turno;
            enriched.disciplina = rai.pea?.pei_discipline?.discipline?.name;
            enriched.responsavel = rai.pea?.teacher;
          }
        }

        if (!enriched.responsavel && alert.responsavel_id) {
          enriched.responsavel = responsibleMap.get(alert.responsavel_id);
        }

        return enriched as DeadlineAlert;
      });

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
