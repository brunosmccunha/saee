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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Info, ChevronDown, X } from 'lucide-react';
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
  default_role: 'titular' | 'substituto';
}

interface DisciplineAssignment {
  disciplineId: string;
  disciplineName: string;
  turno: string;
  teacherIds: string[];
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
  const [selectedTurnos, setSelectedTurnos] = useState<string[]>([]);

  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [assignments, setAssignments] = useState<DisciplineAssignment[]>([]);
  const [selectedAssignments, setSelectedAssignments] = useState<Set<string>>(new Set());

  const [saving, setSaving] = useState(false);
  const [coursePopoverOpen, setCoursePopoverOpen] = useState(false);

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
      .select('id, name, identifier, default_role')
      .eq('type', 'Docente')
      .order('name');
    
    if (!error && data) {
      setTeachers(data as Teacher[]);
    }
  };

  useEffect(() => {
    if (selectedCourse) {
      fetchPeriods();
    } else {
      setPeriods([]);
      setSelectedPeriod('');
      setAvailableTurnos([]);
      setSelectedTurnos([]);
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
    if (selectedPeriod && selectedTurnos.length > 0) {
      fetchDisciplines();
    } else if (!selectedPeriod) {
      setAssignments([]);
      setSelectedAssignments(new Set());
    }
  }, [selectedPeriod, selectedTurnos]);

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
      .in('turno', selectedTurnos)
      .eq('active', true);

    const assignmentsList: DisciplineAssignment[] = [];
    
    for (const cd of courseDisciplines || []) {
      for (const turno of selectedTurnos) {
        const existingForDisciplineTurno = (existingBonds || [])
          .filter(b => b.discipline_id === cd.discipline_id && b.turno === turno)
          .map(b => ({
            name: (b.user as any)?.name || 'Docente',
            role: b.role
          }));

        // Preservar teacherIds anteriores se existirem
        const previousAssignment = assignments.find(
          a => a.disciplineId === cd.disciplines.id && a.turno === turno
        );

        assignmentsList.push({
          disciplineId: cd.disciplines.id,
          disciplineName: cd.disciplines.name,
          turno,
          teacherIds: previousAssignment?.teacherIds || [],
          existingTeachers: existingForDisciplineTurno
        });
      }
    }

    setAssignments(assignmentsList);
    
    // Preservar selectedAssignments para disciplinas que ainda existem
    setSelectedAssignments(prev => {
      const newSet = new Set<string>();
      assignmentsList.forEach(a => {
        const key = `${a.disciplineId}-${a.turno}`;
        if (prev.has(key) || a.teacherIds.length > 0) {
          newSet.add(key);
        }
      });
      return newSet;
    });
  };

  const handleTeachersChange = (disciplineId: string, turno: string, teacherIds: string[]) => {
    setAssignments(prev =>
      prev.map(a =>
        a.disciplineId === disciplineId && a.turno === turno
          ? { ...a, teacherIds }
          : a
      )
    );

    const key = `${disciplineId}-${turno}`;
    if (teacherIds.length > 0) {
      setSelectedAssignments(prev => new Set(prev).add(key));
    } else {
      setSelectedAssignments(prev => {
        const newSet = new Set(prev);
        newSet.delete(key);
        return newSet;
      });
    }
  };

  const handleCheckboxChange = (disciplineId: string, turno: string, checked: boolean) => {
    const key = `${disciplineId}-${turno}`;
    if (checked) {
      setSelectedAssignments(prev => new Set(prev).add(key));
    } else {
      setSelectedAssignments(prev => {
        const newSet = new Set(prev);
        newSet.delete(key);
        return newSet;
      });
    }
  };

  const handleSave = async () => {
    const toInsert = [];
    
    for (const assignment of assignments) {
      const key = `${assignment.disciplineId}-${assignment.turno}`;
      
      if (selectedAssignments.has(key) && assignment.teacherIds.length > 0) {
        for (const teacherId of assignment.teacherIds) {
          const teacher = teachers.find(t => t.id === teacherId);
          toInsert.push({
            user_id: teacherId,
            discipline_id: assignment.disciplineId,
            turno: assignment.turno,
            role: teacher?.default_role || 'titular',
            group_id: groupId,
            active: true
          });
        }
      }
    }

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
    setSelectedTurnos([]);
    setAssignments([]);
    setSelectedAssignments(new Set());
    setCoursePopoverOpen(false);
  };

  const getSelectedCount = () => {
    let count = 0;
    for (const assignment of assignments) {
      const key = `${assignment.disciplineId}-${assignment.turno}`;
      if (selectedAssignments.has(key) && assignment.teacherIds.length > 0) {
        count += assignment.teacherIds.length;
      }
    }
    return count;
  };

  const getTeacherSummary = () => {
    const summary = new Map<string, { count: number; turnos: Set<string> }>();
    
    for (const assignment of assignments) {
      const key = `${assignment.disciplineId}-${assignment.turno}`;
      if (selectedAssignments.has(key) && assignment.teacherIds.length > 0) {
        for (const teacherId of assignment.teacherIds) {
          const teacher = teachers.find(t => t.id === teacherId);
          if (teacher) {
            if (!summary.has(teacher.name)) {
              summary.set(teacher.name, { count: 0, turnos: new Set() });
            }
            const data = summary.get(teacher.name)!;
            data.count++;
            data.turnos.add(assignment.turno);
          }
        }
      }
    }

    return Array.from(summary.entries()).map(([name, data]) => ({
      name,
      count: data.count,
      turnos: Array.from(data.turnos).join(', ')
    }));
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
              <Popover open={coursePopoverOpen} onOpenChange={setCoursePopoverOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className="w-full justify-between"
                  >
                    {selectedCourse
                      ? courses.find((c) => c.id === selectedCourse)?.name
                      : "Selecione o curso..."}
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Buscar curso..." />
                    <CommandList>
                      <CommandEmpty>Nenhum curso encontrado.</CommandEmpty>
                      <CommandGroup>
                        {courses.map((course) => (
                          <CommandItem
                            key={course.id}
                            value={course.name}
                            onSelect={() => {
                              setSelectedCourse(course.id);
                              setCoursePopoverOpen(false);
                            }}
                          >
                            <div className="flex items-center gap-2">
                              <span>{course.name}</span>
                              {course.nivel && (
                                <Badge variant="outline">
                                  {course.nivel}
                                </Badge>
                              )}
                              {course.formacao && (
                                <Badge variant="secondary">
                                  {course.formacao}
                                </Badge>
                              )}
                            </div>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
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
              <div className="space-y-2">
                <Label>Turnos * (pode selecionar múltiplos)</Label>
                <div className="flex flex-wrap gap-3">
                  {availableTurnos.map(turno => (
                    <label key={turno} className="flex items-center gap-2 cursor-pointer">
                      <Checkbox
                        checked={selectedTurnos.includes(turno)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedTurnos(prev => [...prev, turno]);
                          } else {
                            setSelectedTurnos(prev => prev.filter(t => t !== turno));
                          }
                        }}
                      />
                      <span>{turno}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          {selectedTurnos.length > 0 && assignments.length > 0 && (
            <>
              <Separator />

              <div className="space-y-4">
                <h3 className="font-semibold">
                  2. Distribuir Docentes ({assignments.length} disciplinas × turnos disponíveis)
                </h3>

                <ScrollArea className="h-96 border rounded-md p-3">
                  <div className="space-y-3">
                    {assignments.map(assignment => {
                      const key = `${assignment.disciplineId}-${assignment.turno}`;
                      return (
                        <div key={key} className="border rounded-lg p-3">
                          <div className="flex items-start gap-3">
                            <Checkbox
                              checked={selectedAssignments.has(key)}
                              onCheckedChange={(checked) =>
                                handleCheckboxChange(assignment.disciplineId, assignment.turno, checked as boolean)
                              }
                              disabled={assignment.teacherIds.length === 0}
                              className="mt-1"
                            />
                            
                            <div className="flex-1 space-y-2">
                              <div className="flex items-center gap-2">
                                <p className="font-medium">{assignment.disciplineName}</p>
                                <Badge variant="outline">{assignment.turno}</Badge>
                              </div>
                              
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
                              
                              <TeacherMultiSelect
                                teachers={teachers}
                                selectedTeacherIds={assignment.teacherIds}
                                onSelectionChange={(ids) =>
                                  handleTeachersChange(assignment.disciplineId, assignment.turno, ids)
                                }
                                existingTeacherIds={assignment.existingTeachers.map(et => 
                                  teachers.find(t => t.name === et.name)?.id
                                ).filter(Boolean) as string[]}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>
              </div>

              {getSelectedCount() > 0 && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <h3 className="font-semibold">📊 Resumo da Distribuição</h3>
                    <p className="text-sm">
                      <strong>Turnos:</strong> {selectedTurnos.join(', ')}
                    </p>
                    <p className="text-sm">
                      <strong>Total de vínculos:</strong> {getSelectedCount()}
                    </p>
                    {getTeacherSummary().map(({ name, count, turnos }) => {
                      const teacher = teachers.find(t => t.name === name);
                      return (
                        <p key={name} className="text-sm">
                          • {name}: {count} disciplina(s) em {turnos} ({teacher?.default_role === 'titular' ? 'Titular' : 'Substituto'})
                        </p>
                      );
                    })}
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

interface TeacherMultiSelectProps {
  teachers: Teacher[];
  selectedTeacherIds: string[];
  onSelectionChange: (ids: string[]) => void;
  existingTeacherIds?: string[];
}

const TeacherMultiSelect: React.FC<TeacherMultiSelectProps> = ({
  teachers,
  selectedTeacherIds,
  onSelectionChange,
  existingTeacherIds = []
}) => {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const toggleTeacher = (teacherId: string, checked: boolean | string) => {
    if (checked) {
      onSelectionChange([...selectedTeacherIds, teacherId]);
    } else {
      onSelectionChange(selectedTeacherIds.filter(id => id !== teacherId));
    }
  };

  const removeTeacher = (teacherId: string) => {
    onSelectionChange(selectedTeacherIds.filter(id => id !== teacherId));
  };

  const filteredTeachers = teachers.filter(t => 
    !existingTeacherIds.includes(t.id) &&
    (t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.identifier.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={(newOpen) => {
        setOpen(newOpen);
        if (!newOpen) setSearchTerm('');
      }}>
        <PopoverTrigger asChild>
          <Button variant="outline" className="w-full justify-between">
            {selectedTeacherIds.length > 0 
              ? `${selectedTeacherIds.length} docente(s) selecionado(s)` 
              : "Selecionar docentes"}
            <ChevronDown className="ml-2 h-4 w-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-0" align="start">
          <Command shouldFilter={false}>
            <CommandInput 
              placeholder="Buscar por nome ou matrícula..." 
              value={searchTerm}
              onValueChange={setSearchTerm}
            />
            <CommandList>
              <CommandEmpty>
                {searchTerm 
                  ? "Nenhum docente encontrado com esse termo" 
                  : "Todos os docentes já foram adicionados"}
              </CommandEmpty>
              <CommandGroup>
                {filteredTeachers.map(teacher => (
                  <CommandItem 
                    key={teacher.id} 
                    onSelect={() => {}}
                    className="flex items-center gap-2"
                  >
                    <Checkbox
                      checked={selectedTeacherIds.includes(teacher.id)}
                      onCheckedChange={(checked) => toggleTeacher(teacher.id, checked)}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <span className="flex-1">
                      {teacher.name} - {teacher.identifier}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {selectedTeacherIds.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedTeacherIds.map(teacherId => {
            const teacher = teachers.find(t => t.id === teacherId);
            if (!teacher) return null;
            return (
              <Badge key={teacherId} variant="secondary" className="gap-1">
                {teacher.name}
                <button 
                  onClick={() => removeTeacher(teacherId)} 
                  className="ml-1 hover:bg-secondary-foreground/20 rounded-full"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            );
          })}
        </div>
      )}
    </div>
  );
};
