import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Discipline } from '@/hooks/useDisciplines';
import { supabase } from '@/integrations/supabase/client';

interface UserDisciplineManagerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  discipline: Discipline | null;
}

interface CourseContext {
  course_name: string;
  period_number: number;
  period_type: string;
  turnos: string[];
}

interface TeacherAssignment {
  id: string;
  user_id: string;
  discipline_id: string;
  role: string;
  user?: {
    name: string;
    identifier: string;
    email: string;
  };
  contexts?: CourseContext[];
}

export const UserDisciplineManager: React.FC<UserDisciplineManagerProps> = ({
  open,
  onOpenChange,
  discipline,
}) => {
  const [assignments, setAssignments] = useState<TeacherAssignment[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && discipline) {
      fetchAssignments();
    }
  }, [open, discipline]);

  const fetchAssignments = async () => {
    if (!discipline) return;
    
    setLoading(true);
    try {
      console.log('[UserDisciplineManager] 🔍 Buscando professores para:', {
        disciplineId: discipline.id,
        disciplineName: discipline.name
      });
      
      // Buscar atribuições usando RPC function
      const { data: userDisciplines, error: udError } = await supabase
        .rpc('get_discipline_teachers', { p_discipline_id: discipline.id });

      if (udError) {
        console.error('[UserDisciplineManager] ❌ Erro ao buscar professores:', udError);
        throw udError;
      }
      
      console.log('[UserDisciplineManager] ✅ Professores retornados:', {
        count: userDisciplines?.length,
        data: userDisciplines
      });

      // Buscar contextos de curso/período para esta disciplina
      const { data: courseContexts, error: ctxError } = await supabase
        .from('course_disciplines')
        .select(`
          id,
          course_period:course_periods!inner(
            period_number,
            period_type,
            course:courses!inner(
              name,
              turnos
            )
          )
        `)
        .eq('discipline_id', discipline.id)
        .eq('active', true);

      if (ctxError) throw ctxError;

      // Agrupar contextos
      const contexts: CourseContext[] = courseContexts?.map((ctx: any) => ({
        course_name: ctx.course_period?.course?.name || '',
        period_number: ctx.course_period?.period_number || 0,
        period_type: ctx.course_period?.period_type || 'period',
        turnos: ctx.course_period?.course?.turnos || []
      })) || [];

      // Mapear dados da RPC para o formato esperado (RPC já retorna dados flat)
      const assignmentsWithContexts = userDisciplines?.map((teacher: any) => ({
        id: teacher.id,
        user_id: teacher.user_id,
        discipline_id: teacher.discipline_id,
        role: teacher.role,
        user: {
          name: teacher.user_name,
          identifier: teacher.user_identifier,
          email: teacher.user_email
        },
        contexts
      })) || [];

      setAssignments(assignmentsWithContexts);
    } catch (error) {
      console.error('Erro ao buscar atribuições:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'Coordenador':
        return 'Coordenador';
      case 'Professor':
        return 'Professor';
      default:
        return role;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Coordenador':
        return 'bg-purple-100 text-purple-800';
      case 'Professor':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Professores da Disciplina - {discipline?.name}</DialogTitle>
        </DialogHeader>

        <ScrollArea className="h-[500px] pr-4">
          <div className="space-y-4">
            {loading ? (
              <p className="text-muted-foreground text-sm text-center py-8">
                Carregando professores...
              </p>
            ) : assignments.length === 0 ? (
              <Card className="p-6 text-center">
                <p className="text-muted-foreground">
                  Nenhum professor atribuído a esta disciplina.
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  Para atribuir professores e gerenciar turnos, acesse a página de{' '}
                  <a href="/cursos" className="underline font-medium hover:text-foreground">Cursos</a>.
                </p>
              </Card>
            ) : (
              assignments.map((assignment) => (
                <Card key={assignment.id} className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-lg">{assignment.user?.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {assignment.user?.identifier} • {assignment.user?.email}
                        </p>
                      </div>
                      <Badge className={getRoleColor(assignment.role)}>
                        {getRoleLabel(assignment.role)}
                      </Badge>
                    </div>
                    
                    {assignment.contexts && assignment.contexts.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-muted-foreground">
                          Esta disciplina está nos seguintes cursos:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {assignment.contexts.map((ctx, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs font-normal">
                              {ctx.course_name} • 
                              {ctx.period_type === 'year' ? ` ${ctx.period_number}º Ano` : ` ${ctx.period_number}º Período`}
                              {ctx.turnos && ctx.turnos.length > 0 && ` • ${ctx.turnos.join(', ')}`}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              ))
            )}
          </div>
        </ScrollArea>

        <div className="flex justify-end pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
