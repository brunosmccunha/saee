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
      const { data: userDisciplines, error: udError } = await supabase
        .from('user_disciplines')
        .select(`
          id,
          user_id,
          discipline_id,
          role,
          user:users!user_disciplines_user_id_fkey (
            name,
            identifier,
            email
          )
        `)
        .eq('discipline_id', discipline.id);

      if (udError) throw udError;

      setAssignments(userDisciplines || []);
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
