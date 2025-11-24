import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Course } from '@/types/courseTypes';
import { HierarchyNode, CourseStats } from '@/types/hierarchy';
import { TreeNode } from './hierarchy/TreeNode';
import { CourseStatsCards } from './hierarchy/CourseStatsCards';
import { QuickAddPeriod } from './hierarchy/QuickAddPeriod';
import { QuickAddDiscipline } from './hierarchy/QuickAddDiscipline';
import { QuickAddTeacher } from './hierarchy/QuickAddTeacher';
import { DeletePeriodDialog } from './DeletePeriodDialog';
import DeleteDisciplineDialog from './DeleteDisciplineDialog';
import { TeacherBondsDialog, TeacherBondsData } from './TeacherBondsDialog';
import { ConfirmAddTeacherToMultipleTurnos } from './hierarchy/ConfirmAddTeacherToMultipleTurnos';

interface CourseHierarchyDialogProps {
  open: boolean;
  onClose: () => void;
  course: Course | null;
  hierarchyData: HierarchyNode[];
  canEdit: boolean;
  courseStats: CourseStats | null;
  loading: boolean;
  
  // Estados e handlers para adicionar
  showAddPeriod: boolean;
  setShowAddPeriod: (show: boolean) => void;
  onAddPeriod: (periodNumber: number) => Promise<void>;
  periodType: 'year' | 'period';
  existingPeriods: number[];
  
  showAddDiscipline: boolean;
  setShowAddDiscipline: (show: boolean) => void;
  onAddDiscipline: (data: { name: string; description?: string }) => Promise<void>;
  selectedPeriodId: string | null;
  setSelectedPeriodId: (id: string | null) => void;
  
  showAddTeacher: boolean;
  setShowAddTeacher: (show: boolean) => void;
  onAddTeacher: (teacherId: string, role: string) => Promise<void>;
  selectedDisciplineId: string | null;
  setSelectedDisciplineId: (id: string | null) => void;
  selectedTurno: string | null;
  setSelectedTurno: (turno: string | null) => void;
  
  // Estados e handlers para deletar
  showDeletePeriod: boolean;
  setShowDeletePeriod: (show: boolean) => void;
  onConfirmDeletePeriod: () => Promise<void>;
  periodToDelete: any;
  
  showDeleteDiscipline: boolean;
  setShowDeleteDiscipline: (show: boolean) => void;
  onConfirmDeleteDiscipline: () => Promise<void>;
  disciplineToDelete: any;
  
  showDeleteTeacher: boolean;
  setShowDeleteTeacher: (show: boolean) => void;
  onConfirmDeleteTeacher: (action: 'remove' | 'deactivate', bondIds: string[]) => Promise<void>;
  teacherBondsData: TeacherBondsData | null;
  originBondId: string | null;
  setOriginBondId: (id: string | null) => void;
  
  // Estados para confirmação de múltiplos turnos
  showConfirmMultipleTurnos: boolean;
  setShowConfirmMultipleTurnos: (show: boolean) => void;
  onConfirmMultipleTurnos: (selectedTurnos: string[]) => void;
  pendingTeacherName: string;
  currentDisciplineName: string;
  availableTurnos: string[];
  currentTurno: string;
}

export const CourseHierarchyDialog: React.FC<CourseHierarchyDialogProps> = ({
  open,
  onClose,
  course,
  hierarchyData,
  canEdit,
  courseStats,
  loading,
  showAddPeriod,
  setShowAddPeriod,
  onAddPeriod,
  periodType,
  existingPeriods,
  showAddDiscipline,
  setShowAddDiscipline,
  onAddDiscipline,
  selectedPeriodId,
  setSelectedPeriodId,
  showAddTeacher,
  setShowAddTeacher,
  onAddTeacher,
  selectedDisciplineId,
  setSelectedDisciplineId,
  selectedTurno,
  setSelectedTurno,
  showDeletePeriod,
  setShowDeletePeriod,
  onConfirmDeletePeriod,
  periodToDelete,
  showDeleteDiscipline,
  setShowDeleteDiscipline,
  onConfirmDeleteDiscipline,
  disciplineToDelete,
  showDeleteTeacher,
  setShowDeleteTeacher,
  onConfirmDeleteTeacher,
  teacherBondsData,
  originBondId,
  setOriginBondId,
  showConfirmMultipleTurnos,
  setShowConfirmMultipleTurnos,
  onConfirmMultipleTurnos,
  pendingTeacherName,
  currentDisciplineName,
  availableTurnos,
  currentTurno,
}) => {
  if (!course) return null;

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-[95vw] w-full h-[95vh] max-h-[95vh] p-0 gap-0 overflow-hidden flex flex-col">
          <DialogHeader className="px-6 py-4 border-b shrink-0">
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <DialogTitle className="text-lg sm:text-xl">
                  {course.name}
                </DialogTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {course.nivel && course.formacao && `${course.nivel} - ${course.formacao}`}
                  {course.group?.name && ` • ${course.group.name}`}
                </p>
              </div>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-6 py-4">
            {loading ? (
              <div className="space-y-6">
                {/* Skeleton para estatísticas */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[1, 2, 3, 4].map(i => (
                    <Skeleton key={i} className="h-24 w-full" />
                  ))}
                </div>

                {/* Skeleton para estrutura */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-6 w-40" />
                    <Skeleton className="h-9 w-32" />
                  </div>
                  
                  {/* Skeleton para períodos */}
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="space-y-2">
                      <Skeleton className="h-12 w-full" />
                      <div className="ml-6 space-y-2">
                        <Skeleton className="h-10 w-[95%]" />
                        <Skeleton className="h-10 w-[90%]" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {courseStats && (
                  <CourseStatsCards stats={courseStats} />
                )}

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold">Estrutura do Curso</h3>
                    {canEdit && (
                      <Button
                        onClick={() => setShowAddPeriod(true)}
                        variant="outline"
                        size="sm"
                      >
                        Adicionar Período
                      </Button>
                    )}
                  </div>
                  {hierarchyData.length > 0 ? (
                    hierarchyData.map((node, index) => (
                      <TreeNode key={node.id} node={node} nodeIndex={index} />
                    ))
                  ) : (
                    <div className="border rounded-lg p-8 text-center text-muted-foreground">
                      Nenhuma estrutura cadastrada. Adicione períodos para começar.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialogs de ação */}
      <QuickAddPeriod
        isOpen={showAddPeriod}
        onClose={() => setShowAddPeriod(false)}
        onAdd={onAddPeriod}
        periodType={periodType}
        existingPeriods={existingPeriods}
      />

      <QuickAddDiscipline
        isOpen={showAddDiscipline}
        onClose={() => {
          setShowAddDiscipline(false);
          setSelectedPeriodId(null);
        }}
        onAdd={onAddDiscipline}
        semesterId={selectedPeriodId || ''}
        groupId={course?.group_id || null}
      />

      <QuickAddTeacher
        isOpen={showAddTeacher}
        onClose={() => {
          setShowAddTeacher(false);
          setSelectedDisciplineId(null);
          setSelectedTurno(null);
        }}
        onAdd={onAddTeacher}
        disciplineId={selectedDisciplineId || ''}
        groupId={course?.group_id || null}
        turno={selectedTurno}
      />

      <DeletePeriodDialog
        open={showDeletePeriod}
        onOpenChange={setShowDeletePeriod}
        onConfirm={onConfirmDeletePeriod}
        periodNumber={periodToDelete?.period_number || 0}
        periodType={periodToDelete?.period_type || 'period'}
      />

      <DeleteDisciplineDialog
        open={showDeleteDiscipline}
        onOpenChange={setShowDeleteDiscipline}
        onDelete={onConfirmDeleteDiscipline}
        disciplineData={disciplineToDelete ? {
          id: disciplineToDelete.discipline.id,
          name: disciplineToDelete.discipline.name,
          periodId: disciplineToDelete.periodId
        } : null}
      />

      <TeacherBondsDialog
        open={showDeleteTeacher}
        onOpenChange={(open) => {
          setShowDeleteTeacher(open);
          if (!open) {
            setOriginBondId(null);
          }
        }}
        onRemove={(bondIds) => onConfirmDeleteTeacher('remove', bondIds)}
        onDeactivate={(bondIds) => onConfirmDeleteTeacher('deactivate', bondIds)}
        bondsData={teacherBondsData}
        originBondId={originBondId}
      />

      <ConfirmAddTeacherToMultipleTurnos
        open={showConfirmMultipleTurnos}
        onClose={() => setShowConfirmMultipleTurnos(false)}
        onConfirm={onConfirmMultipleTurnos}
        teacherName={pendingTeacherName}
        disciplineName={currentDisciplineName}
        courseTurnos={availableTurnos}
        currentTurno={currentTurno}
      />
    </>
  );
};