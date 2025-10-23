import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Info, AlertTriangle, Trash2, BookOpen } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useDisciplines } from '@/hooks/useDisciplines';

interface Semester {
  id: string;
  semester: number;
  turno: string[] | null;
  course_year_id: string;
  course_year?: { year: number };
}

interface CourseDiscipline {
  id: string;
  discipline_id: string;
  course_semester_id: string;
  discipline?: {
    id: string;
    name: string;
    code: string;
    active: boolean;
  };
}

interface DisciplineManagementStepProps {
  courseId: string;
  semesters: Semester[];
  onRefresh: () => void;
}

export function DisciplineManagementStep({ courseId, semesters, onRefresh }: DisciplineManagementStepProps) {
  const [selectedSemesterId, setSelectedSemesterId] = useState<string>('');
  const [selectedDisciplineId, setSelectedDisciplineId] = useState<string>('');
  const [courseDisciplines, setCourseDisciplines] = useState<CourseDiscipline[]>([]);
  const [adding, setAdding] = useState(false);
  const { disciplines } = useDisciplines();
  const { toast } = useToast();

  const activeDisciplines = disciplines.filter(d => d.active);

  useEffect(() => {
    fetchCourseDisciplines();
  }, [courseId]);

  const fetchCourseDisciplines = async () => {
    const { data, error } = await supabase
      .from('course_disciplines')
      .select(`
        id,
        discipline_id,
        course_semester_id,
        discipline:disciplines(id, name, code, active)
      `)
      .in('course_semester_id', semesters.map(s => s.id));

    if (!error && data) {
      setCourseDisciplines(data as any);
    }
  };

  const handleAddDiscipline = async () => {
    if (!selectedSemesterId || !selectedDisciplineId) return;

    // Check if already exists
    const exists = courseDisciplines.some(
      cd => cd.course_semester_id === selectedSemesterId && cd.discipline_id === selectedDisciplineId
    );

    if (exists) {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Esta disciplina já está cadastrada neste semestre'
      });
      return;
    }

    try {
      setAdding(true);
      const { error } = await supabase
        .from('course_disciplines')
        .insert({
          course_semester_id: selectedSemesterId,
          discipline_id: selectedDisciplineId
        });

      if (error) throw error;

      toast({ title: 'Disciplina adicionada com sucesso!' });
      setSelectedDisciplineId('');
      fetchCourseDisciplines();
      onRefresh();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao adicionar disciplina',
        description: error.message
      });
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveDiscipline = async (id: string) => {
    try {
      const { error } = await supabase
        .from('course_disciplines')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({ title: 'Disciplina removida com sucesso!' });
      fetchCourseDisciplines();
      onRefresh();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao remover disciplina',
        description: error.message
      });
    }
  };

  const semestersWithShifts = semesters.filter(s => s.turno && s.turno.length > 0);

  const groupedDisciplines = semestersWithShifts.map(semester => ({
    semester,
    disciplines: courseDisciplines.filter(cd => cd.course_semester_id === semester.id)
  }));

  return (
    <div className="space-y-6">
      <div className="border rounded-lg p-4 bg-muted/30">
        <h3 className="font-semibold mb-4">Adicionar Disciplinas</h3>
        <div className="space-y-3">
          <Select value={selectedSemesterId} onValueChange={setSelectedSemesterId}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione semestre/turno" />
            </SelectTrigger>
            <SelectContent>
              {semestersWithShifts.map(semester => (
                <SelectItem key={semester.id} value={semester.id}>
                  {semester.course_year?.year}º Ano - {semester.semester}º Sem ({semester.turno?.join(', ')})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedDisciplineId} onValueChange={setSelectedDisciplineId}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione a disciplina" />
            </SelectTrigger>
            <SelectContent>
              {activeDisciplines.map(discipline => (
                <SelectItem key={discipline.id} value={discipline.id}>
                  {discipline.name} ({discipline.code})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            onClick={handleAddDiscipline}
            disabled={adding || !selectedSemesterId || !selectedDisciplineId}
            className="w-full"
          >
            {adding ? 'Adicionando...' : '+ Adicionar Disciplina'}
          </Button>
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-4">Disciplinas por Semestre/Turno</h3>
        <div className="space-y-4">
          {semestersWithShifts.length === 0 ? (
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                Configure os turnos dos semestres primeiro.
              </AlertDescription>
            </Alert>
          ) : (
            groupedDisciplines.map(({ semester, disciplines: semesterDisciplines }) => (
              <div key={semester.id} className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <h4 className="font-medium">
                    {semester.course_year?.year}º Ano - {semester.semester}º Semestre
                  </h4>
                  {semester.turno && semester.turno.map(t => (
                    <Badge key={t} variant="outline">{t}</Badge>
                  ))}
                </div>

                {semesterDisciplines.length === 0 ? (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      Nenhuma disciplina cadastrada
                    </AlertDescription>
                  </Alert>
                ) : (
                  <div className="space-y-2">
                    {semesterDisciplines.map(cd => (
                      <div
                        key={cd.id}
                        className="flex items-center justify-between p-2 border rounded hover:bg-muted/50"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-sm">
                            {cd.discipline?.name} ({cd.discipline?.code})
                          </span>
                          <Badge variant={cd.discipline?.active ? 'default' : 'secondary'}>
                            {cd.discipline?.active ? 'Ativo' : 'Inativo'}
                          </Badge>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRemoveDiscipline(cd.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          Adicione disciplinas para cada semestre/turno antes de atribuir docentes.
        </AlertDescription>
      </Alert>
    </div>
  );
}
