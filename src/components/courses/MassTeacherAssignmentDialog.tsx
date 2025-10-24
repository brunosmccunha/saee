import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2, Plus, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';

interface Teacher {
  id: string;
  name: string;
  identifier: string;
  default_role: 'titular' | 'substituto';
}

interface Course {
  id: string;
  name: string;
  nivel: string | null;
  formacao: string | null;
  turnos: string[];
}

interface Period {
  id: string;
  period_number: number;
  period_type: 'year' | 'period';
}

interface Discipline {
  id: string;
  name: string;
}

interface SelectedContext {
  id: string;
  course: Course;
  turnos: string[];
  disciplines: Discipline[];
  periodId: string;
  periodNumber: number;
  periodType: 'year' | 'period';
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string | null;
  isGlobalAdmin: boolean;
  onSuccess?: () => void;
}

export const MassTeacherAssignmentDialog: React.FC<Props> = ({
  open,
  onOpenChange,
  groupId,
  isGlobalAdmin,
  onSuccess
}) => {
  const { toast } = useToast();
  
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [selectedTeachers, setSelectedTeachers] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [periods, setPeriods] = useState<Period[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<string>('');
  const [availableTurnos, setAvailableTurnos] = useState<string[]>([]);
  const [selectedTurnos, setSelectedTurnos] = useState<string[]>([]);
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [selectedDisciplines, setSelectedDisciplines] = useState<string[]>([]);
  
  const [contexts, setContexts] = useState<SelectedContext[]>([]);
  const [duplicates, setDuplicates] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      fetchTeachers();
    } else {
      resetForm();
    }
  }, [open]);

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
    if (selectedTeachers.length > 0 && open) {
      fetchCourses();
    }
  }, [selectedTeachers, open]);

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

  useEffect(() => {
    if (selectedCourse) {
      fetchPeriods();
    } else {
      setPeriods([]);
      setSelectedPeriod('');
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
    if (selectedPeriod && selectedTeachers.length > 0) {
      fetchDisciplines();
    } else {
      setDisciplines([]);
      setSelectedDisciplines([]);
    }
  }, [selectedPeriod, selectedTeachers]);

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

    setDisciplines((courseDisciplines || []).map(cd => ({
      id: cd.disciplines.id,
      name: cd.disciplines.name
    })));
  };

  const handleAddContext = () => {
    if (!selectedCourse || !selectedPeriod || selectedTurnos.length === 0 || selectedDisciplines.length === 0) {
      toast({
        variant: "destructive",
        title: "Seleção incompleta",
        description: "Por favor, selecione curso, período, turno(s) e disciplina(s)."
      });
      return;
    }

    const course = courses.find(c => c.id === selectedCourse)!;
    const period = periods.find(p => p.id === selectedPeriod)!;
    const disciplinesList = disciplines.filter(d => selectedDisciplines.includes(d.id));

    const newContext: SelectedContext = {
      id: `${Date.now()}-${Math.random()}`,
      course,
      turnos: [...selectedTurnos],
      disciplines: disciplinesList,
      periodId: selectedPeriod,
      periodNumber: period.period_number,
      periodType: period.period_type
    };

    setContexts([...contexts, newContext]);
    
    setSelectedCourse('');
    setSelectedPeriod('');
    setSelectedTurnos([]);
    setSelectedDisciplines([]);
    
    toast({
      title: "Contexto adicionado",
      description: `${disciplinesList.length} disciplina(s) em ${selectedTurnos.length} turno(s)`
    });
  };

  const handleRemoveContext = (contextId: string) => {
    setContexts(contexts.filter(c => c.id !== contextId));
  };

  useEffect(() => {
    if (contexts.length > 0 && selectedTeachers.length > 0) {
      checkDuplicates();
    }
  }, [contexts, selectedTeachers]);

  const checkDuplicates = async () => {
    const allCombinations = contexts.flatMap(ctx =>
      ctx.disciplines.flatMap(disc =>
        ctx.turnos.flatMap(turno =>
          selectedTeachers.map(teacherId => ({
            teacher_id: teacherId,
            discipline_id: disc.id,
            turno
          }))
        )
      )
    );

    const { data, error } = await supabase
      .from('user_disciplines')
      .select('user_id, discipline_id, turno')
      .in('user_id', selectedTeachers)
      .eq('active', true);

    if (!error && data) {
      const duplicateKeys = allCombinations
        .filter(combo =>
          data.some(existing =>
            existing.user_id === combo.teacher_id &&
            existing.discipline_id === combo.discipline_id &&
            existing.turno === combo.turno
          )
        )
        .map(combo => `${combo.teacher_id}-${combo.discipline_id}-${combo.turno}`);
      
      setDuplicates(duplicateKeys);
    }
  };

  const handleSave = async () => {
    if (selectedTeachers.length === 0 || contexts.length === 0) return;

    setSaving(true);
    try {
      const allInserts = contexts.flatMap(ctx =>
        ctx.disciplines.flatMap(disc =>
          ctx.turnos.flatMap(turno =>
            selectedTeachers.map(teacherId => {
              const teacher = teachers.find(t => t.id === teacherId);
              return {
                user_id: teacherId,
                discipline_id: disc.id,
                turno,
                role: teacher?.default_role || 'titular',
                group_id: groupId,
                active: true
              };
            })
          )
        )
      );

      // Verificar vínculos existentes (ativos E inativos)
      const { data: existing } = await supabase
        .from('user_disciplines')
        .select('id, user_id, discipline_id, turno, active')
        .in('user_id', selectedTeachers);

      const existingMap = new Map(
        (existing || []).map(e => [`${e.user_id}-${e.discipline_id}-${e.turno}`, e])
      );

      const toInsert = [];
      const toReactivate = [];
      const alreadyActive = [];

      for (const insert of allInserts) {
        const key = `${insert.user_id}-${insert.discipline_id}-${insert.turno}`;
        const existingBond = existingMap.get(key);

        if (!existingBond) {
          // Não existe - inserir novo
          toInsert.push(insert);
        } else if (!existingBond.active) {
          // Existe mas está inativo - reativar
          toReactivate.push(existingBond.id);
        } else {
          // Existe e está ativo - ignorar
          alreadyActive.push(key);
        }
      }

      // Executar inserções
      if (toInsert.length > 0) {
        const { error: insertError } = await supabase
          .from('user_disciplines')
          .insert(toInsert);
        
        if (insertError) throw insertError;
      }

      // Executar reativações
      if (toReactivate.length > 0) {
        const reactivateUpdates = toReactivate.map(async (id) => {
          const bond = (existing || []).find(e => e.id === id);
          const teacher = teachers.find(t => t.id === bond?.user_id);
          return supabase
            .from('user_disciplines')
            .update({ active: true, role: teacher?.default_role || 'titular' })
            .eq('id', id);
        });
        
        await Promise.all(reactivateUpdates);
      }

      // Mensagem de sucesso
      const messages = [];
      if (toInsert.length > 0) messages.push(`${toInsert.length} novo(s) vínculo(s) criado(s)`);
      if (toReactivate.length > 0) messages.push(`${toReactivate.length} vínculo(s) reativado(s)`);
      if (alreadyActive.length > 0) messages.push(`${alreadyActive.length} já ativo(s)`);

      toast({
        title: "Vínculos processados com sucesso!",
        description: messages.join(', ')
      });

      onSuccess?.();
      onOpenChange(false);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao processar vínculos",
        description: error.message
      });
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setSelectedTeachers([]);
    setSearchTerm('');
    setContexts([]);
    setSelectedCourse('');
    setSelectedPeriod('');
    setSelectedTurnos([]);
    setSelectedDisciplines([]);
    setDuplicates([]);
  };

  const getTotalBonds = () => {
    return contexts.reduce((total, ctx) => 
      total + (ctx.disciplines.length * ctx.turnos.length), 0
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Adicionar Docente em Múltiplas Disciplinas</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-4">
            <div>
              <Label>Buscar e Selecionar Docentes *</Label>
              <Input
                placeholder="Buscar por nome ou matrícula..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="mb-2"
              />
              
              <ScrollArea className="h-48 border rounded-md p-2">
                {teachers
                  .filter(t =>
                    t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    t.identifier.includes(searchTerm)
                  )
                  .map(teacher => (
                    <label key={teacher.id} className="flex items-center gap-2 p-2 hover:bg-muted rounded cursor-pointer">
                      <Checkbox
                        checked={selectedTeachers.includes(teacher.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedTeachers([...selectedTeachers, teacher.id]);
                          } else {
                            setSelectedTeachers(selectedTeachers.filter(id => id !== teacher.id));
                          }
                        }}
                      />
                      <div className="flex-1">
                        <p className="font-medium text-sm">{teacher.name}</p>
                        <p className="text-xs text-muted-foreground">{teacher.identifier}</p>
                      </div>
                      <Badge variant={teacher.default_role === 'titular' ? 'default' : 'secondary'}>
                        {teacher.default_role === 'titular' ? 'Titular' : 'Substituto'}
                      </Badge>
                    </label>
                  ))}
              </ScrollArea>
              
              {selectedTeachers.length > 0 && (
                <p className="text-sm text-muted-foreground mt-2">
                  {selectedTeachers.length} docente(s) selecionado(s)
                </p>
              )}
            </div>
          </div>

          {selectedTeachers.length > 0 && (
            <>
              <Separator />
              
              <div className="space-y-4">
                <h3 className="font-semibold">Adicionar Disciplinas</h3>
                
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
                    <Label>Turno(s) * (pode selecionar múltiplos)</Label>
                    <div className="flex flex-wrap gap-3 mt-2">
                      {availableTurnos.map(turno => (
                        <label key={turno} className="flex items-center gap-2 cursor-pointer">
                          <Checkbox
                            checked={selectedTurnos.includes(turno)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedTurnos([...selectedTurnos, turno]);
                              } else {
                                setSelectedTurnos(selectedTurnos.filter(t => t !== turno));
                              }
                            }}
                          />
                          {turno}
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {selectedPeriod && (
                  <div>
                    <Label>Disciplina(s) * (pode selecionar múltiplas)</Label>
                    {disciplines.length > 0 ? (
                      <ScrollArea className="h-40 border rounded-md p-3 mt-2">
                        <div className="space-y-2">
                          {disciplines.map(disc => (
                            <label key={disc.id} className="flex items-center gap-2 cursor-pointer">
                              <Checkbox
                                checked={selectedDisciplines.includes(disc.id)}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    setSelectedDisciplines([...selectedDisciplines, disc.id]);
                                  } else {
                                    setSelectedDisciplines(selectedDisciplines.filter(d => d !== disc.id));
                                  }
                                }}
                              />
                              {disc.name}
                            </label>
                          ))}
                        </div>
                      </ScrollArea>
                    ) : (
                      <p className="text-sm text-muted-foreground mt-2">
                        Nenhuma disciplina disponível (docente já está em todas ou período sem disciplinas)
                      </p>
                    )}
                  </div>
                )}

                <Button 
                  onClick={handleAddContext}
                  disabled={!selectedCourse || !selectedPeriod || selectedTurnos.length === 0 || selectedDisciplines.length === 0}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar à Lista
                </Button>
              </div>
            </>
          )}

          {contexts.length > 0 && (
            <>
              <Separator />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">
                    Disciplinas Selecionadas ({getTotalBonds()} vínculos)
                  </h3>
                  <Badge variant="secondary">{contexts.length} contexto(s)</Badge>
                </div>

                {duplicates.length > 0 && (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Atenção:</strong> {duplicates.length} vínculo(s) duplicado(s) será(ão) ignorado(s).
                    </AlertDescription>
                  </Alert>
                )}

                <ScrollArea className="h-60 border rounded-md p-3">
                  <div className="space-y-3">
                    {contexts.map((ctx) => (
                      <div key={ctx.id} className="bg-muted p-3 rounded-lg">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="font-medium">
                              {ctx.course.name}
                              {ctx.course.nivel && ` - ${ctx.course.nivel}`}
                              {ctx.course.formacao && ` - ${ctx.course.formacao}`}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {ctx.periodNumber}º {ctx.periodType === 'year' ? 'Ano' : 'Período'}
                            </p>
                            <div className="flex flex-wrap gap-1 mt-2">
                              {ctx.turnos.map(turno => (
                                <Badge key={turno} variant="outline" className="text-xs">
                                  {turno}
                                </Badge>
                              ))}
                            </div>
                            <div className="mt-2 space-y-1">
                              {ctx.disciplines.map(disc => (
                                <p key={disc.id} className="text-sm">• {disc.name}</p>
                              ))}
                            </div>
                            <p className="text-xs text-muted-foreground mt-2">
                              Total: {ctx.disciplines.length * ctx.turnos.length} vínculo(s)
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveContext(ctx.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button 
            onClick={handleSave}
            disabled={selectedTeachers.length === 0 || contexts.length === 0 || saving}
          >
            {saving ? 'Salvando...' : `Salvar ${getTotalBonds() * selectedTeachers.length} Vínculo(s)`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
