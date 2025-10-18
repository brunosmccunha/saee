import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Course } from '@/types/courseTypes';
import { Plus, Trash2, ChevronRight, ChevronDown, Power, PowerOff } from 'lucide-react';
import CourseDisciplinesManager from './CourseDisciplinesManager';
import { fetchCoursesData, toggleCourseYearStatus, toggleCourseSemesterStatus } from '@/services/courseService';
import { useToast } from '@/hooks/use-toast';

interface CourseHierarchyManagerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course: Course | null;
  onAddYear: (courseId: string, year: number) => Promise<any>;
  onAddSemester: (courseYearId: string, semester: number, turno: string[] | null, copyFromPrevious: boolean, previousSemesterId?: string) => Promise<any>;
  onRemoveYear: (id: string) => Promise<boolean>;
  onRemoveSemester: (id: string) => Promise<boolean>;
}

const TURNOS = ['Matutino', 'Vespertino', 'Noturno', 'Integral'];

const CourseHierarchyManager: React.FC<CourseHierarchyManagerProps> = ({
  open,
  onOpenChange,
  course: initialCourse,
  onAddYear,
  onAddSemester,
  onRemoveYear,
  onRemoveSemester
}) => {
  const [course, setCourse] = useState<Course | null>(initialCourse);
  const [newYear, setNewYear] = useState('');
  const [newSemester, setNewSemester] = useState('');
  const [selectedYearId, setSelectedYearId] = useState<string | null>(null);
  const [selectedTurnos, setSelectedTurnos] = useState<string[]>([]);
  const [copyFromPrevious, setCopyFromPrevious] = useState(false);
  const [deleteYearId, setDeleteYearId] = useState<string | null>(null);
  const [deleteSemesterId, setDeleteSemesterId] = useState<string | null>(null);
  const [expandedYears, setExpandedYears] = useState<Set<string>>(new Set());
  const [selectedSemesterForDisciplines, setSelectedSemesterForDisciplines] = useState<{
    semesterId: string;
    turno: string | null;
  } | null>(null);
  const { toast } = useToast();

  // Atualizar curso local quando o prop mudar
  useEffect(() => {
    setCourse(initialCourse);
  }, [initialCourse]);

  // Recarregar dados do curso específico
  const reloadCourse = async () => {
    if (!course) return;
    
    try {
      const { courses } = await fetchCoursesData();
      const updatedCourse = courses.find(c => c.id === course.id);
      if (updatedCourse) {
        setCourse(updatedCourse);
      }
    } catch (error) {
      console.error('Erro ao recarregar curso:', error);
    }
  };

  const handleAddYear = async () => {
    if (!newYear || !course) return;
    const yearNum = parseInt(newYear);
    if (isNaN(yearNum)) return;

    await onAddYear(course.id, yearNum);
    setNewYear('');
    await reloadCourse();
  };

  const handleAddSemester = async () => {
    if (!selectedYearId || !newSemester) return;
    
    const semesterNumber = parseInt(newSemester);
    if (isNaN(semesterNumber)) return;

    const selectedYear = course?.years?.find(y => y.id === selectedYearId);
    const previousSemester = selectedYear?.semesters?.find(s => s.semester === semesterNumber - 1);

    await onAddSemester(
      selectedYearId, 
      semesterNumber, 
      selectedTurnos.length > 0 ? selectedTurnos : null,
      copyFromPrevious && previousSemester !== undefined,
      previousSemester?.id
    );
    
    setNewSemester('');
    setSelectedYearId(null);
    setSelectedTurnos([]);
    setCopyFromPrevious(false);
    await reloadCourse();
  };

  const handleRemoveYear = async () => {
    if (!deleteYearId) return;
    
    const success = await onRemoveYear(deleteYearId);
    if (success) {
      await reloadCourse();
    }
    setDeleteYearId(null);
  };

  const handleRemoveSemester = async () => {
    if (!deleteSemesterId) return;
    
    const success = await onRemoveSemester(deleteSemesterId);
    if (success) {
      await reloadCourse();
    }
    setDeleteSemesterId(null);
  };

  const handleToggleYearStatus = async (yearId: string, currentActive: boolean) => {
    const { success } = await toggleCourseYearStatus(yearId, !currentActive);
    if (success) {
      toast({
        title: currentActive ? "Ano desativado" : "Ano ativado",
        description: "Status alterado com sucesso",
      });
      await reloadCourse();
    }
  };

  const handleToggleSemesterStatus = async (semesterId: string, currentActive: boolean) => {
    const { success } = await toggleCourseSemesterStatus(semesterId, !currentActive);
    if (success) {
      toast({
        title: currentActive ? "Semestre desativado" : "Semestre ativado",
        description: "Status alterado com sucesso",
      });
      await reloadCourse();
    }
  };

  const toggleTurno = (turno: string) => {
    setSelectedTurnos(prev => 
      prev.includes(turno) 
        ? prev.filter(t => t !== turno)
        : [...prev, turno]
    );
  };

  const handleRemoveTurno = async (semesterId: string, turnoToRemove: string) => {
    if (!course) return;
    
    try {
      const year = course.years?.find(y => 
        y.semesters?.some(s => s.id === semesterId)
      );
      const semester = year?.semesters?.find(s => s.id === semesterId);
      
      if (!semester || !semester.turno) return;
      
      const updatedTurnos = semester.turno.filter(t => t !== turnoToRemove);
      
      // Se remover todos os turnos, excluir o semestre
      if (updatedTurnos.length === 0) {
        const success = await onRemoveSemester(semesterId);
        if (success) {
          toast({
            title: "Último turno removido",
            description: "O semestre foi excluído automaticamente",
          });
          await reloadCourse();
        }
        return;
      }
      
      const { supabase } = await import('@/integrations/supabase/client');
      const { error } = await supabase
        .from('course_semesters')
        .update({ turno: updatedTurnos })
        .eq('id', semesterId);
      
      if (error) throw error;
      
      toast({
        title: "Turno removido",
        description: "O turno foi removido com sucesso",
      });
      
      await reloadCourse();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao remover turno",
        description: error.message,
      });
    }
  };

  const toggleYear = (yearId: string) => {
    setExpandedYears(prev => {
      const newSet = new Set(prev);
      if (newSet.has(yearId)) {
        newSet.delete(yearId);
      } else {
        newSet.add(yearId);
      }
      return newSet;
    });
  };

  const sortedYears = course?.years?.sort((a, b) => a.year - b.year) || [];

  if (!course) return null;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-5xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Gerenciar Hierarquia: {course.name}</DialogTitle>
            <DialogDescription>
              Adicione e organize anos, semestres e turnos do curso
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Adicionar Ano */}
            <Card className="p-4">
              <h3 className="font-semibold mb-3">Adicionar Ano</h3>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Número do ano (ex: 1)"
                  value={newYear}
                  onChange={(e) => setNewYear(e.target.value)}
                  min="1"
                />
                <Button onClick={handleAddYear} className="bg-brasil-green hover:bg-brasil-green/90">
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar
                </Button>
              </div>
            </Card>

            {/* Adicionar Semestre */}
            <Card className="p-4">
              <h3 className="font-semibold mb-3">Adicionar Semestre</h3>
              <div className="space-y-3">
                <div>
                  <Label>Ano</Label>
                  <select
                    className="w-full p-2 border rounded-md bg-background"
                    value={selectedYearId || ''}
                    onChange={(e) => setSelectedYearId(e.target.value)}
                  >
                    <option value="">Selecione um ano</option>
                    {sortedYears.map(year => (
                      <option key={year.id} value={year.id}>
                        {year.year}º Ano
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <Label>Semestre</Label>
                  <select
                    className="w-full p-2 border rounded-md bg-background"
                    value={newSemester}
                    onChange={(e) => setNewSemester(e.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                  </select>
                </div>

                <div>
                  <Label className="mb-2 block">Turnos</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {TURNOS.map(turno => (
                      <div key={turno} className="flex items-center space-x-2">
                        <Checkbox
                          id={`turno-${turno}`}
                          checked={selectedTurnos.includes(turno)}
                          onCheckedChange={() => toggleTurno(turno)}
                        />
                        <Label htmlFor={`turno-${turno}`} className="cursor-pointer">
                          {turno}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="copyPrevious"
                    checked={copyFromPrevious}
                    onCheckedChange={(checked) => setCopyFromPrevious(checked as boolean)}
                  />
                  <Label htmlFor="copyPrevious" className="cursor-pointer">
                    Copiar disciplinas e docentes do semestre anterior
                  </Label>
                </div>

                <Button 
                  onClick={handleAddSemester}
                  disabled={!selectedYearId || !newSemester}
                  className="w-full bg-brasil-green hover:bg-brasil-green/90"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Semestre
                </Button>
              </div>
            </Card>

            {/* Estrutura Hierárquica */}
            <Card className="p-4">
              <h3 className="font-semibold mb-3">Estrutura do Curso</h3>
              <div className="space-y-2">
                {sortedYears.length > 0 ? (
                  sortedYears.map(year => {
                    const isYearExpanded = expandedYears.has(year.id);
                    
                    return (
                      <div key={year.id} className="border rounded-lg p-3">
                        <div className="flex items-center justify-between">
                          <button
                            onClick={() => toggleYear(year.id)}
                            className="flex items-center gap-2 flex-1 text-left font-medium"
                          >
                            {isYearExpanded ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                            <span>{year.year}º Ano</span>
                            <Badge variant={year.active ? "default" : "destructive"}>
                              {year.active ? "Ativo" : "Inativo"}
                            </Badge>
                          </button>
                          <div className="flex gap-2">
                            <Button
                              variant={year.active ? "outline" : "default"}
                              size="sm"
                              onClick={() => handleToggleYearStatus(year.id, year.active)}
                              title={year.active ? "Desativar ano" : "Ativar ano"}
                            >
                              {year.active ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleteYearId(year.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>

                        {isYearExpanded && year.semesters && year.semesters.length > 0 && (
                          <div className="ml-6 mt-3 space-y-2">
                            {year.semesters.map(semester => {
                              const turnos = semester.turno || ['Geral'];
                              
                              return (
                                <div key={semester.id} className="space-y-2">
                                  <div className="flex items-center gap-2">
                                    <span className="font-medium text-sm text-muted-foreground">
                                      {semester.semester}º Semestre
                                    </span>
                                    <Badge variant={semester.active ? "default" : "destructive"} className="text-xs">
                                      {semester.active ? "Ativo" : "Inativo"}
                                    </Badge>
                                    <div className="flex gap-2 ml-auto">
                                      <Button
                                        variant={semester.active ? "outline" : "default"}
                                        size="sm"
                                        onClick={() => handleToggleSemesterStatus(semester.id, semester.active)}
                                        title={semester.active ? "Desativar semestre" : "Ativar semestre"}
                                      >
                                        {semester.active ? <PowerOff className="h-3 w-3" /> : <Power className="h-3 w-3" />}
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setDeleteSemesterId(semester.id)}
                                      >
                                        <Trash2 className="h-3 w-3 text-destructive" />
                                      </Button>
                                    </div>
                                  </div>
                                  {turnos.map(turno => (
                                    <div key={`${semester.id}-${turno}`} className="border rounded p-3 ml-4 bg-muted/50">
                                      <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium">{turno}</span>
                                        <div className="flex gap-2">
                                          <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setSelectedSemesterForDisciplines({
                                              semesterId: semester.id,
                                              turno: turno === 'Geral' ? null : turno
                                            })}
                                          >
                                            Gerenciar Disciplinas
                                          </Button>
                                          <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleRemoveTurno(semester.id, turno)}
                                            title="Remover turno"
                                          >
                                            <Trash2 className="h-3 w-3 text-destructive" />
                                          </Button>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Nenhum ano cadastrado. Adicione um ano para começar.
                  </p>
                )}
              </div>
            </Card>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog de confirmação para excluir ano */}
      <AlertDialog open={!!deleteYearId} onOpenChange={(open) => !open && setDeleteYearId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este ano? Esta ação só é possível se o ano estiver vazio (sem semestres).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleRemoveYear} className="bg-destructive hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Dialog de confirmação para excluir semestre */}
      <AlertDialog open={!!deleteSemesterId} onOpenChange={(open) => !open && setDeleteSemesterId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este semestre? Esta ação só é possível se o semestre estiver vazio (sem disciplinas).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleRemoveSemester} className="bg-destructive hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Dialog para Gerenciar Disciplinas */}
      {selectedSemesterForDisciplines && (
        <Dialog open={!!selectedSemesterForDisciplines} onOpenChange={() => setSelectedSemesterForDisciplines(null)}>
          <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Gerenciar Disciplinas</DialogTitle>
              <DialogDescription>
                Adicione e gerencie disciplinas para este semestre
              </DialogDescription>
            </DialogHeader>
            <CourseDisciplinesManager
              courseId={selectedSemesterForDisciplines.semesterId}
              groupId={course?.group_id || null}
            />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};

export default CourseHierarchyManager;
