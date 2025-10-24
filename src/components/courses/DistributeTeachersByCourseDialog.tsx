import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Course {
  id: string;
  name: string;
  nivel: string | null;
  formacao: string | null;
  turnos: string[];
  group_id: string | null;
}

interface Period {
  id: string;
  period_number: number;
  period_type: 'year' | 'period';
}

interface Teacher {
  id: string;
  name: string;
  identifier: string;
}

interface DisciplineAssignment {
  disciplineId: string;
  disciplineName: string;
  teacherId: string | null;
  existingTeachers: Array<{
    name: string;
    role: string;
  }>;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string | null;
  isGlobalAdmin: boolean;
  onSuccess?: () => void;
}

export const DistributeTeachersByCourseDialog: React.FC<Props> = ({
  open,
  onOpenChange,
  groupId,
  isGlobalAdmin,
  onSuccess
}) => {
  const { toast } = useToast();

  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [periods, setPeriods] = useState<Period[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<string>('');
  const [availableTurnos, setAvailableTurnos] = useState<string[]>([]);
  const [selectedTurno, setSelectedTurno] = useState<string>('');

  const [globalRole, setGlobalRole] = useState<'titular' | 'substituto'>('titular');

  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [assignments, setAssignments] = useState<DisciplineAssignment[]>([]);
  const [selectedAssignments, setSelectedAssignments] = useState<Set<string>>(new Set());

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      fetchCourses();
      fetchTeachers();
    } else {
      resetForm();
    }
  }, [open]);

  const fetchCourses = async () => {
    const { data: allCourses, error } = await supabase
      .from('courses')
      .select('id, name, nivel, formacao, turnos, group_id')
      .eq('active', true)
      .order('name');
    
    if (error) {
      console.error('Erro ao buscar cursos:', error);
      return;
    }

    // LÓGICA OPÇÃO 3:
    // - Admin Global → TODOS os cursos
    // - Admin de Campus → cursos do campus + sem grupo
    const filteredCourses = isGlobalAdmin
      ? (allCourses || [])
      : (allCourses || []).filter(c => 
          c.group_id === groupId || c.group_id === null
        );
    
    setCourses(filteredCourses);
  };

  const fetchTeachers = async () => {
    const { data, error } = await supabase
      .from('users')
      .select('id, name, identifier')
      .eq('type', 'Docente')
      .order('name');
    
    if (!error && data) {
      setTeachers(data);
    }
  };

  useEffect(() => {
    if (selectedCourse) {
      fetchPeriods();
    } else {
      setPeriods([]);
      setSelectedPeriod('');
      setAvailableTurnos([]);
      setSelectedTurno('');
    }
  }, [selectedCourse]);

  const fetchPeriods = async () => {
    const { data, error } = await supabase
      .from('course_periods')
      .select('id, period_number, period_type')
      .eq('course_id', selectedCourse)
      .eq('active', true)
      .order('period_number');
    
    if (!error && data) {
      setPeriods(data as Period[]);
      
      const course = courses.find(c => c.id === selectedCourse);
      if (course?.turnos) {
        setAvailableTurnos(course.turnos);
      }
    }
  };

  useEffect(() => {
    if (selectedPeriod && selectedTurno) {
      fetchDisciplines();
    } else {
      setAssignments([]);
      setSelectedAssignments(new Set());
    }
  }, [selectedPeriod, selectedTurno]);

  const fetchDisciplines = async () => {
    const { data: courseDisciplines, error: cdError } = await supabase
      .from('course_disciplines')
      .select(`
        discipline_id,
        disciplines!inner(id, name, active)
      `)
      .eq('course_period_id', selectedPeriod)
      .eq('disciplines.active', true);
    
    if (cdError) {
      console.error('Erro ao buscar disciplinas:', cdError);
      return;
    }

    const disciplineIds = (courseDisciplines || []).map(cd => cd.discipline_id);
    
    const { data: existingBonds } = await supabase
      .from('user_disciplines')
      .select(`
        discipline_id,
        turno,
        role,
        user:users!user_disciplines_user_id_fkey(id, name)
      `)
      .in('discipline_id', disciplineIds)
      .eq('turno', selectedTurno)
      .eq('active', true);

    const assignmentsList: DisciplineAssignment[] = (courseDisciplines || []).map(cd => {
      const existingForDiscipline = (existingBonds || [])
        .filter(b => b.discipline_id === cd.discipline_id)
        .map(b => ({
          name: (b.user as any)?.name || 'Docente',
          role: b.role
        }));

      return {
        disciplineId: cd.disciplines.id,
        disciplineName: cd.disciplines.name,
        teacherId: null,
        existingTeachers: existingForDiscipline
      };
    });

    setAssignments(assignmentsList);
  };

  const handleTeacherChange = (disciplineId: string, teacherId: string | null) => {
    setAssignments(prev =>
      prev.map(a =>
        a.disciplineId === disciplineId
          ? { ...a, teacherId }
          : a
      )
    );

    if (teacherId) {
      setSelectedAssignments(prev => new Set(prev).add(disciplineId));
    } else {
      setSelectedAssignments(prev => {
        const newSet = new Set(prev);
        newSet.delete(disciplineId);
        return newSet;
      });
    }
  };

  const handleCheckboxChange = (disciplineId: string, checked: boolean) => {
    if (checked) {
      setSelectedAssignments(prev => new Set(prev).add(disciplineId));
    } else {
      setSelectedAssignments(prev => {
        const newSet = new Set(prev);
        newSet.delete(disciplineId);
        return newSet;
      });
    }
  };

  const handleSave = async () => {
    const toInsert = assignments
      .filter(a => selectedAssignments.has(a.disciplineId) && a.teacherId)
      .map(a => ({
        user_id: a.teacherId!,
        discipline_id: a.disciplineId,
        turno: selectedTurno,
        role: globalRole,
        group_id: groupId,
        active: true
      }));

    if (toInsert.length === 0) {
      toast({
        variant: "destructive",
        title: "Nenhum vínculo selecionado",
        description: "Selecione pelo menos uma disciplina com docente."
      });
      return;
    }

    setSaving(true);
    try {
      const checks = await Promise.all(
        toInsert.map(async (insert) => {
          const { data } = await supabase
            .from('user_disciplines')
            .select('id')
            .eq('user_id', insert.user_id)
            .eq('discipline_id', insert.discipline_id)
            .eq('turno', insert.turno)
            .eq('active', true)
            .maybeSingle();
          
          return { insert, exists: !!data };
        })
      );

      const toActuallyInsert = checks.filter(c => !c.exists).map(c => c.insert);
      const skipped = checks.length - toActuallyInsert.length;

      if (toActuallyInsert.length === 0) {
        toast({
          variant: "destructive",
          title: "Nenhum vínculo novo",
          description: "Todos os vínculos selecionados já existem."
        });
        setSaving(false);
        return;
      }

      const { error } = await supabase
        .from('user_disciplines')
        .insert(toActuallyInsert);

      if (error) throw error;

      toast({
        title: "Vínculos criados com sucesso!",
        description: `${toActuallyInsert.length} vínculo(s) criado(s)${skipped > 0 ? `, ${skipped} duplicata(s) ignorada(s)` : ''}.`
      });

      onSuccess?.();
      onOpenChange(false);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao criar vínculos",
        description: error.message
      });
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setSelectedCourse('');
    setSelectedPeriod('');
    setSelectedTurno('');
    setGlobalRole('titular');
    setAssignments([]);
    setSelectedAssignments(new Set());
  };

  const getSelectedCount = () => {
    return assignments.filter(a => selectedAssignments.has(a.disciplineId) && a.teacherId).length;
  };

  const getTeacherSummary = () => {
    const summary = new Map<string, number>();
    
    assignments
      .filter(a => selectedAssignments.has(a.disciplineId) && a.teacherId)
      .forEach(a => {
        const teacher = teachers.find(t => t.id === a.teacherId);
        if (teacher) {
          summary.set(teacher.name, (summary.get(teacher.name) || 0) + 1);
        }
      });

    return Array.from(summary.entries());
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Distribuir Docentes por Curso</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-4">
            <h3 className="font-semibold">1. Selecionar Contexto</h3>
            
            <div>
              <Label>Curso *</Label>
              <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o curso" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map(course => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.name}
                      {course.nivel && ` - ${course.nivel}`}
                      {course.formacao && ` - ${course.formacao}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedCourse && (
              <div>
                <Label>Período/Ano *</Label>
                <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o período/ano" />
                  </SelectTrigger>
                  <SelectContent>
                    {periods.map(period => (
                      <SelectItem key={period.id} value={period.id}>
                        {period.period_number}º {period.period_type === 'year' ? 'Ano' : 'Período'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {selectedPeriod && availableTurnos.length > 0 && (
              <div>
                <Label>Turno *</Label>
                <Select value={selectedTurno} onValueChange={setSelectedTurno}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o turno" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableTurnos.map(turno => (
                      <SelectItem key={turno} value={turno}>
                        {turno}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {selectedTurno && assignments.length > 0 && (
            <>
              <Separator />

              <div>
                <Label>📌 Papel Global dos Docentes Selecionados *</Label>
                <div className="flex gap-4 mt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      value="titular"
                      checked={globalRole === 'titular'}
                      onChange={(e) => setGlobalRole(e.target.value as 'titular' | 'substituto')}
                      className="cursor-pointer"
                    />
                    Titular
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      value="substituto"
                      checked={globalRole === 'substituto'}
                      onChange={(e) => setGlobalRole(e.target.value as 'titular' | 'substituto')}
                      className="cursor-pointer"
                    />
                    Substituto
                  </label>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-semibold">
                  2. Distribuir Docentes ({assignments.length} disciplinas disponíveis)
                </h3>

                <ScrollArea className="h-96 border rounded-md p-3">
                  <div className="space-y-3">
                    {assignments.map(assignment => (
                      <div key={assignment.disciplineId} className="border rounded-lg p-3">
                        <div className="flex items-start gap-3">
                          <Checkbox
                            checked={selectedAssignments.has(assignment.disciplineId)}
                            onCheckedChange={(checked) =>
                              handleCheckboxChange(assignment.disciplineId, checked as boolean)
                            }
                            disabled={!assignment.teacherId}
                            className="mt-1"
                          />
                          
                          <div className="flex-1 space-y-2">
                            <p className="font-medium">{assignment.disciplineName}</p>
                            
                            {assignment.existingTeachers.length > 0 && (
                              <Alert className="py-2">
                                <Info className="h-4 w-4" />
                                <AlertDescription className="text-xs">
                                  <strong>Já tem:</strong>{' '}
                                  {assignment.existingTeachers.map((et, idx) => (
                                    <span key={idx}>
                                      {et.name} ({et.role === 'titular' ? 'Titular' : 'Substituto'})
                                      {idx < assignment.existingTeachers.length - 1 ? ', ' : ''}
                                    </span>
                                  ))}
                                </AlertDescription>
                              </Alert>
                            )}
                            
                            <Select
                              value={assignment.teacherId || 'NONE'}
                              onValueChange={(value) =>
                                handleTeacherChange(assignment.disciplineId, value === 'NONE' ? null : value)
                              }
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="-- Não selecionar --" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="NONE">-- Não selecionar --</SelectItem>
                                {teachers.map(teacher => (
                                  <SelectItem key={teacher.id} value={teacher.id}>
                                    {teacher.name} - {teacher.identifier}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>

              {getSelectedCount() > 0 && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <h3 className="font-semibold">📊 Resumo</h3>
                    {getTeacherSummary().map(([name, count]) => (
                      <p key={name} className="text-sm">
                        • {name}: {count} disciplina(s) ({globalRole === 'titular' ? 'Titular' : 'Substituto'})
                      </p>
                    ))}
                    <p className="text-sm font-medium">
                      Total: {getSelectedCount()} vínculo(s)
                    </p>
                  </div>
                </>
              )}
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button 
            onClick={handleSave}
            disabled={getSelectedCount() === 0 || saving}
          >
            {saving ? 'Salvando...' : `Salvar ${getSelectedCount()} Vínculo(s)`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
