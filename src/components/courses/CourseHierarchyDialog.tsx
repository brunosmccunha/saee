import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Course } from '@/types/courseTypes';
import { HierarchyNode, CourseStats } from '@/types/hierarchy';
import { TreeNode } from './hierarchy/TreeNode';
import { CourseStatsCards } from './hierarchy/CourseStatsCards';

interface CourseHierarchyDialogProps {
  open: boolean;
  onClose: () => void;
  course: Course | null;
  hierarchyData: HierarchyNode[];
  courseStats: CourseStats | null;
  loading: boolean;
}

export const CourseHierarchyDialog: React.FC<CourseHierarchyDialogProps> = ({
  open,
  onClose,
  course,
  hierarchyData,
  courseStats,
  loading,
}) => {
  if (!course) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] w-full h-[95vh] max-h-[95vh] p-0 gap-0 overflow-hidden flex flex-col">
        <DialogHeader className="px-6 py-4 border-b shrink-0">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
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
            <div className="flex items-center justify-center h-64">
              <p className="text-muted-foreground">Carregando estrutura do curso...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {courseStats && (
                <CourseStatsCards stats={courseStats} />
              )}

              <div className="space-y-3">
                <h3 className="text-base font-semibold">Estrutura do Curso</h3>
                {hierarchyData.length > 0 ? (
                  hierarchyData.map((node) => (
                    <TreeNode key={node.id} node={node} />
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
  );
};