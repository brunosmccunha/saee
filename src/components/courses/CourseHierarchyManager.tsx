import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Plus, ChevronRight, Copy, Trash2 } from 'lucide-react';
import { Course, CourseYear, CourseSemester } from '@/types/courseTypes';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import CourseDisciplinesManager from './CourseDisciplinesManager';
import { fetchCoursesData } from '@/services/courseService';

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
  const [expandedYear, setExpandedYear] = useState<string | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<CourseSemester | null>(null);
  const [showDisciplines, setShowDisciplines] = useState(false);
  const [copyFromPrevious, setCopyFromPrevious] = useState(false);
  const [semesterTurno, setSemesterTurno] = useState<{ [key: string]: string[] }>({});
  const [deleteYearId, setDeleteYearId] = useState<string | null>(null);
  const [deleteSemesterId, setDeleteSemesterId] = useState<string | null>(null);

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

  const handleAddSemester = async (yearId: string, semesterNum: number, previousSemesterId?: string) => {
    const turnoKey = `${yearId}-${semesterNum}`;
    const turno = semesterTurno[turnoKey] || null;
    
    await onAddSemester(yearId, semesterNum, turno, copyFromPrevious, previousSemesterId);
    
    // Limpar seleção de turno
    setSemesterTurno(prev => {
      const newState = { ...prev };
      delete newState[turnoKey];
      return newState;
    });
    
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

  const toggleTurno = (yearId: string, semesterNum: number, turno: string) => {
    const key = `${yearId}-${semesterNum}`;
    setSemesterTurno(prev => {
      const current = prev[key] || [];
      const newTurnos = current.includes(turno)
        ? current.filter(t => t !== turno)
        : [...current, turno];
      
      return {
        ...prev,
        [key]: newTurnos
      };
    });
  };

  const getPreviousSemester = (year: CourseYear, currentSemester: number): string | undefined => {
    if (currentSemester === 2) {
      return year.semesters?.find(s => s.semester === 1)?.id;
    } else if (currentSemester === 1 && course?.years) {
      const previousYear = course.years.find(y => y.year === year.year - 1);
      return previousYear?.semesters?.find(s => s.semester === 2)?.id;
    }
    return undefined;
  };

  const sortedYears = course?.years?.sort((a, b) => b.year - a.year) || [];

  if (!course) return null;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Gerenciar: {course.name}</DialogTitle>
          </DialogHeader>

          {showDisciplines && selectedSemester ? (
            <div>
              <Button 
                variant="outline" 
                onClick={() => setShowDisciplines(false)}
                className="mb-4"
              >
                ← Voltar
              </Button>
              <CourseDisciplinesManager 
                courseId={selectedSemester.id} 
                groupId={course.group_id} 
              />
            </div>
          ) : (
            <Tabs defaultValue="hierarchy" className="w-full">
              <TabsList>
                <TabsTrigger value="hierarchy">Hierarquia</TabsTrigger>
              </TabsList>

              <TabsContent value="hierarchy" className="space-y-4">
                {/* Adicionar Ano */}
                <Card className="p-4">
                  <Label className="font-semibold mb-2 block">Adicionar Ano</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      placeholder="Ex: 2025"
                      value={newYear}
                      onChange={(e) => setNewYear(e.target.value)}
                      className="flex-1"
                    />
                    <Button onClick={handleAddYear} disabled={!newYear}>
                      <Plus className="h-4 w-4 mr-2" />
                      Adicionar
                    </Button>
                  </div>
                </Card>

                {/* Lista de Anos */}
                <div className="space-y-2">
                  {sortedYears.map((year) => (
                    <Card key={year.id} className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setExpandedYear(expandedYear === year.id ? null : year.id)}
                          >
                            <ChevronRight className={`h-4 w-4 transition-transform ${expandedYear === year.id ? 'rotate-90' : ''}`} />
                          </Button>
                          <span className="font-semibold text-lg">Ano {year.year}</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteYearId(year.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>

                      {expandedYear === year.id && (
                        <div className="ml-8 space-y-3">
                          {/* Opção de copiar do semestre anterior */}
                          <div className="flex items-center space-x-2 mb-3">
                            <Checkbox
                              id={`copy-${year.id}`}
                              checked={copyFromPrevious}
                              onCheckedChange={(checked) => setCopyFromPrevious(checked as boolean)}
                            />
                            <Label htmlFor={`copy-${year.id}`} className="text-sm">
                              <Copy className="h-3 w-3 inline mr-1" />
                              Copiar disciplinas e docentes do semestre anterior
                            </Label>
                          </div>

                          {/* Botões para adicionar semestres */}
                          <div className="space-y-3">
                            {/* Semestre 1 */}
                            {!year.semesters?.find(s => s.semester === 1) && (
                              <div className="space-y-2 p-3 border rounded-lg">
                                <Label className="font-medium">1º Semestre</Label>
                                <div className="space-y-2">
                                  <Label className="text-sm">Turnos * (selecione um ou mais)</Label>
                                  <div className="flex flex-wrap gap-2">
                                    {TURNOS.map(turno => (
                                      <div key={turno} className="flex items-center space-x-2">
                                        <Checkbox
                                          id={`${year.id}-1-${turno}`}
                                          checked={semesterTurno[`${year.id}-1`]?.includes(turno) || false}
                                          onCheckedChange={() => toggleTurno(year.id, 1, turno)}
                                        />
                                        <Label htmlFor={`${year.id}-1-${turno}`} className="text-sm cursor-pointer">
                                          {turno}
                                        </Label>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleAddSemester(year.id, 1, getPreviousSemester(year, 1))}
                                  disabled={!semesterTurno[`${year.id}-1`]?.length}
                                  className="w-full"
                                >
                                  <Plus className="h-4 w-4 mr-1" />
                                  Adicionar 1º Semestre
                                </Button>
                              </div>
                            )}
                            
                            {/* Semestre 2 */}
                            {!year.semesters?.find(s => s.semester === 2) && (
                              <div className="space-y-2 p-3 border rounded-lg">
                                <Label className="font-medium">2º Semestre</Label>
                                <div className="space-y-2">
                                  <Label className="text-sm">Turnos * (selecione um ou mais)</Label>
                                  <div className="flex flex-wrap gap-2">
                                    {TURNOS.map(turno => (
                                      <div key={turno} className="flex items-center space-x-2">
                                        <Checkbox
                                          id={`${year.id}-2-${turno}`}
                                          checked={semesterTurno[`${year.id}-2`]?.includes(turno) || false}
                                          onCheckedChange={() => toggleTurno(year.id, 2, turno)}
                                        />
                                        <Label htmlFor={`${year.id}-2-${turno}`} className="text-sm cursor-pointer">
                                          {turno}
                                        </Label>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleAddSemester(year.id, 2, getPreviousSemester(year, 2))}
                                  disabled={!semesterTurno[`${year.id}-2`]?.length}
                                  className="w-full"
                                >
                                  <Plus className="h-4 w-4 mr-1" />
                                  Adicionar 2º Semestre
                                </Button>
                              </div>
                            )}
                          </div>

                          {/* Lista de Semestres */}
                          <div className="space-y-2">
                            {year.semesters?.sort((a, b) => a.semester - b.semester).map((semester) => (
                              <Card key={semester.id} className="p-3 bg-muted">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <span className="font-medium">{semester.semester}º Semestre</span>
                                    {semester.turno && semester.turno.length > 0 && (
                                      <span className="ml-2 text-sm text-muted-foreground">
                                        • {semester.turno.join(', ')}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex gap-2">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => {
                                        setSelectedSemester(semester);
                                        setShowDisciplines(true);
                                      }}
                                    >
                                      Gerenciar Disciplinas
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => setDeleteSemesterId(semester.id)}
                                    >
                                      <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                  </div>
                                </div>
                              </Card>
                            ))}
                          </div>
                        </div>
                      )}
                    </Card>
                  ))}
                </div>

                {sortedYears.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    Nenhum ano cadastrado. Adicione um ano para começar.
                  </p>
                )}
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog de confirmação para excluir ano */}
      <AlertDialog open={!!deleteYearId} onOpenChange={(open) => !open && setDeleteYearId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Ano</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este ano? Todos os semestres e disciplinas vinculados também serão excluídos. Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleRemoveYear} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Dialog de confirmação para excluir semestre */}
      <AlertDialog open={!!deleteSemesterId} onOpenChange={(open) => !open && setDeleteSemesterId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Semestre</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este semestre? Todas as disciplinas vinculadas também serão excluídas. Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleRemoveSemester} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default CourseHierarchyManager;
