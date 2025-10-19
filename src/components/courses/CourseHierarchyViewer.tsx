import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Course } from '@/types/courseTypes';
import { HierarchyNode, CourseStats } from '@/types/hierarchy';
import { CourseStatsCards } from './hierarchy/CourseStatsCards';
import { TreeNode } from './hierarchy/TreeNode';
import { AddYearCard } from './hierarchy/AddYearCard';
import { AddSemesterCard } from './hierarchy/AddSemesterCard';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useCourseDisciplines } from '@/hooks/useCourseDisciplines';
import CourseDisciplinesManager from './CourseDisciplinesManager';
import { useToast } from '@/hooks/use-toast';

interface CourseHierarchyViewerProps {
  course: Course | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddYear?: (courseId: string, year: number) => Promise<any>;
  onAddSemester?: (courseYearId: string, semester: number, turno: string[] | null, copyFromPrevious: boolean, previousSemesterId?: string) => Promise<any>;
  onToggleYearStatus?: (id: string, active: boolean) => Promise<void>;
  onToggleSemesterStatus?: (id: string, active: boolean) => Promise<void>;
  onRemoveYear?: (id: string) => Promise<boolean>;
  onRemoveSemester?: (id: string) => Promise<boolean>;
  onToggleDisciplineStatus?: (id: string, active: boolean) => Promise<void>;
  onRemoveDiscipline?: (id: string) => Promise<boolean>;
  onRemoveTeacher?: (disciplineTeacherId: string) => Promise<boolean>;
}

export const CourseHierarchyViewer: React.FC<CourseHierarchyViewerProps> = ({
  course,
  open,
  onOpenChange,
  onAddYear,
  onAddSemester,
  onToggleYearStatus,
  onToggleSemesterStatus,
  onRemoveYear,
  onRemoveSemester,
  onToggleDisciplineStatus,
  onRemoveDiscipline,
  onRemoveTeacher,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [stats, setStats] = useState<CourseStats | null>(null);
  const [hierarchyData, setHierarchyData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [deleteYearId, setDeleteYearId] = useState<string | null>(null);
  const [deleteSemesterId, setDeleteSemesterId] = useState<string | null>(null);
  const [managingSemesterId, setManagingSemesterId] = useState<string | null>(null);
  const { getFullCourseHierarchy, getCourseStats } = useCourseDisciplines();
  const { toast } = useToast();

  useEffect(() => {
    if (course && open) {
      loadData();
    }
  }, [course, open]);

  const loadData = async () => {
    if (!course) return;
    
    setLoading(true);
    try {
      const [hierarchyResult, statsResult] = await Promise.all([
        getFullCourseHierarchy(course.id),
        getCourseStats(course.id),
      ]);

      setHierarchyData(hierarchyResult);
      setStats(statsResult);
    } catch (error) {
      console.error('Error loading course data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddYear = async (year: number) => {
    if (!course?.id || !onAddYear) return;
    
    try {
      await onAddYear(course.id, year);
      await loadData();
      toast({
        title: "Ano adicionado",
        description: `${year}º ano adicionado com sucesso`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao adicionar ano",
        description: error.message,
      });
    }
  };

  const handleAddSemester = async (
    courseYearId: string, 
    semester: number, 
    turno: string[] | null, 
    copyFromPrevious: boolean, 
    previousSemesterId?: string
  ) => {
    if (!onAddSemester) return;
    
    try {
      await onAddSemester(courseYearId, semester, turno, copyFromPrevious, previousSemesterId);
      await loadData();
      toast({
        title: "Semestre adicionado",
        description: `${semester}º semestre adicionado com sucesso`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao adicionar semestre",
        description: error.message,
      });
    }
  };

  const handleToggleYearStatus = async (id: string, currentActive: boolean) => {
    if (!onToggleYearStatus) return;
    
    try {
      await onToggleYearStatus(id, !currentActive);
      await loadData();
      toast({
        title: currentActive ? "Ano desativado" : "Ano ativado",
        description: "Status atualizado com sucesso",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao atualizar status",
        description: error.message,
      });
    }
  };

  const handleToggleSemesterStatus = async (id: string, currentActive: boolean) => {
    if (!onToggleSemesterStatus) return;
    
    try {
      await onToggleSemesterStatus(id, !currentActive);
      await loadData();
      toast({
        title: currentActive ? "Semestre desativado" : "Semestre ativado",
        description: "Status atualizado com sucesso",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao atualizar status",
        description: error.message,
      });
    }
  };

  const handleConfirmDeleteYear = async () => {
    if (!deleteYearId || !onRemoveYear) return;
    
    try {
      const success = await onRemoveYear(deleteYearId);
      if (success) {
        await loadData();
        toast({
          title: "Ano removido",
          description: "Ano removido com sucesso",
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao remover ano",
        description: error.message,
      });
    } finally {
      setDeleteYearId(null);
    }
  };

  const handleConfirmDeleteSemester = async () => {
    if (!deleteSemesterId || !onRemoveSemester) return;
    
    try {
      const success = await onRemoveSemester(deleteSemesterId);
      if (success) {
        await loadData();
        toast({
          title: "Semestre removido",
          description: "Semestre removido com sucesso",
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao remover semestre",
        description: error.message,
      });
    } finally {
      setDeleteSemesterId(null);
    }
  };

  const handleToggleDisciplineStatus = async (id: string, active: boolean) => {
    if (!onToggleDisciplineStatus) return;
    
    try {
      await onToggleDisciplineStatus(id, !active);
      await loadData();
      toast({
        title: active ? "Disciplina desativada" : "Disciplina ativada",
        description: "Status da disciplina atualizado com sucesso",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao atualizar status",
        description: error.message,
      });
    }
  };

  const handleRemoveDiscipline = async (id: string) => {
    if (!onRemoveDiscipline) return;
    
    try {
      const result = await onRemoveDiscipline(id);
      if (result) {
        await loadData();
        toast({
          title: "Disciplina removida",
          description: "Disciplina removida com sucesso",
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao remover disciplina",
        description: error.message,
      });
    }
  };

  const handleRemoveTeacher = async (teacherId: string) => {
    if (!onRemoveTeacher) return;
    
    try {
      const result = await onRemoveTeacher(teacherId);
      if (result) {
        await loadData();
        toast({
          title: "Docente removido",
          description: "Docente removido da disciplina com sucesso",
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao remover docente",
        description: error.message,
      });
    }
  };

  const buildHierarchyTree = (): HierarchyNode[] => {
    if (!hierarchyData || !hierarchyData.years) return [];

    return hierarchyData.years.map((year: any) => {
      const yearNode: HierarchyNode = {
        id: year.id,
        type: 'year',
        label: `${year.year}`,
        active: year.active,
        metadata: {
          year: year.year,
          count: year.semesters?.length || 0,
        },
        children: [],
        actions: [
          {
            type: 'toggle',
            label: year.active ? 'Desativar' : 'Ativar',
            onClick: () => handleToggleYearStatus(year.id, year.active)
          },
          {
            type: 'delete',
            label: 'Remover',
            onClick: () => setDeleteYearId(year.id)
          }
        ]
      };

      if (year.semesters) {
        year.semesters.forEach((semester: any) => {
          const semesterNode: HierarchyNode = {
            id: semester.id,
            type: 'semester',
            label: `${semester.semester}º Semestre`,
            active: semester.active,
            metadata: {
              semester: semester.semester,
              count: semester.disciplines?.length || 0,
            },
            children: [],
            actions: [
              {
                type: 'toggle',
                label: semester.active ? 'Desativar' : 'Ativar',
                onClick: () => handleToggleSemesterStatus(semester.id, semester.active)
              },
              {
                type: 'delete',
                label: 'Remover',
                onClick: () => setDeleteSemesterId(semester.id)
              }
            ]
          };

          // Group disciplines by shift
          const disciplinesByShift: { [key: string]: any[] } = {};
          
          // Se tem turnos definidos, criar um nó para cada turno
          const shifts = semester.turno && semester.turno.length > 0 
            ? semester.turno 
            : ['Geral'];

          if (semester.disciplines && semester.disciplines.length > 0) {
            // Para cada turno, adicionar TODAS as disciplinas
            shifts.forEach((shift: string) => {
              disciplinesByShift[shift] = semester.disciplines
                .map((cd: any) => cd.discipline)
                .filter(Boolean);
            });
          } else {
            // Se não tem disciplinas, criar os turnos vazios
            shifts.forEach((shift: string) => {
              disciplinesByShift[shift] = [];
            });
          }

          // Create shift nodes
          Object.entries(disciplinesByShift).forEach(([shift, disciplines]) => {
            const shiftNode: HierarchyNode = {
              id: `${semester.id}-${shift}`,
              type: 'shift',
              label: shift,
              active: true,
              metadata: {
                shift,
                count: disciplines.length,
              },
              children: [],
              actions: [
                {
                  type: 'manage',
                  label: 'Gerenciar Disciplinas',
                  onClick: () => setManagingSemesterId(semester.id)
                }
              ]
            };

            // Add discipline nodes
            disciplines.forEach((discipline: any) => {
            const disciplineNode: HierarchyNode = {
              id: discipline.id,
              type: 'discipline',
              label: discipline.name,
              active: discipline.active,
              metadata: {
                code: discipline.code,
                count: discipline.teachers?.length || 0,
              },
              children: [],
              actions: [
                {
                  type: 'toggle',
                  label: discipline.active ? 'Desativar' : 'Ativar',
                  onClick: () => handleToggleDisciplineStatus(discipline.id, discipline.active)
                },
                {
                  type: 'delete',
                  label: 'Remover',
                  onClick: () => handleRemoveDiscipline(discipline.id)
                }
              ]
            };

              // Add teacher nodes
              if (discipline.teachers) {
                discipline.teachers.forEach((teacher: any) => {
                  if (teacher.user) {
                    disciplineNode.children!.push({
                      id: teacher.id,
                      type: 'teacher',
                      label: teacher.user.name,
                      active: true,
                      metadata: {
                        role: teacher.role,
                        email: teacher.user.email,
                      },
                      actions: [
                        {
                          type: 'delete',
                          label: 'Remover',
                          onClick: () => handleRemoveTeacher(teacher.id)
                        }
                      ]
                    });
                  }
                });
              }

              shiftNode.children!.push(disciplineNode);
            });

            semesterNode.children!.push(shiftNode);
          });

          yearNode.children!.push(semesterNode);
        });
      }

      return yearNode;
    });
  };

  const hierarchyTree = buildHierarchyTree();
  const yearsWithSemesters = hierarchyData?.years?.map((year: any) => ({
    ...year,
    semesters: year.semesters || []
  })) || [];

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
        <DialogTitle>
          Curso: {course?.name}
          {course?.coordenador && (
            <> - {course.coordenador.name} ({course.coordenador.identifier})</>
          )}
        </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {stats && (
              <CourseStatsCards stats={stats} loading={loading} />
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {onAddYear && (
                <AddYearCard onAdd={handleAddYear} loading={loading} />
              )}
              {onAddSemester && yearsWithSemesters.length > 0 && (
                <AddSemesterCard 
                  years={yearsWithSemesters} 
                  onAdd={handleAddSemester} 
                  loading={loading} 
                />
              )}
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Buscar disciplina, código ou docente..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="border rounded-md p-4 space-y-2">
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">
                  Carregando hierarquia...
                </div>
              ) : hierarchyTree.length > 0 ? (
                hierarchyTree.map((node) => (
                  <TreeNode key={node.id} node={node} />
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  {yearsWithSemesters.length === 0 
                    ? "Nenhum ano cadastrado. Adicione o primeiro ano acima."
                    : "Nenhuma estrutura cadastrada para este curso."
                  }
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteYearId !== null} onOpenChange={(open) => !open && setDeleteYearId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover Ano</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover este ano? Esta ação não pode ser desfeita e removerá todos os semestres e disciplinas associados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDeleteYear} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteSemesterId !== null} onOpenChange={(open) => !open && setDeleteSemesterId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover Semestre</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover este semestre? Esta ação não pode ser desfeita e removerá todas as disciplinas associadas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDeleteSemester} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={managingSemesterId !== null} onOpenChange={(open) => !open && setManagingSemesterId(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Gerenciar Disciplinas</DialogTitle>
          </DialogHeader>
          <CourseDisciplinesManager 
            courseId={managingSemesterId}
            groupId={course?.group_id || null}
            onDisciplinesChange={() => loadData()}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};
