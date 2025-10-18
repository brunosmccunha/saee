import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Course } from '@/types/courseTypes';
import { HierarchyNode, CourseStats } from '@/types/hierarchy';
import { CourseStatsCards } from './hierarchy/CourseStatsCards';
import { TreeNode } from './hierarchy/TreeNode';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useCourseDisciplines } from '@/hooks/useCourseDisciplines';

interface CourseHierarchyViewerProps {
  course: Course | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CourseHierarchyViewer: React.FC<CourseHierarchyViewerProps> = ({
  course,
  open,
  onOpenChange,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [stats, setStats] = useState<CourseStats | null>(null);
  const [hierarchyData, setHierarchyData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const { getFullCourseHierarchy, getCourseStats } = useCourseDisciplines();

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

  const buildHierarchyTree = (): HierarchyNode[] => {
    if (!hierarchyData || !hierarchyData.years) return [];

    return hierarchyData.years.map((year: any) => {
      const yearNode: HierarchyNode = {
        id: year.id,
        type: 'year',
        label: `${year.year}º Ano`,
        active: year.active,
        metadata: {
          year: year.year,
          count: year.semesters?.length || 0,
        },
        children: [],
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
          };

          // Group disciplines by shift
          const disciplinesByShift: { [key: string]: any[] } = {};
          
          if (semester.disciplines) {
            semester.disciplines.forEach((cd: any) => {
              if (cd.discipline) {
                const shifts = semester.turno || ['Geral'];
                shifts.forEach((shift: string) => {
                  if (!disciplinesByShift[shift]) {
                    disciplinesByShift[shift] = [];
                  }
                  disciplinesByShift[shift].push(cd.discipline);
                });
              }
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            Visualizar Hierarquia: {course?.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {stats && (
            <CourseStatsCards stats={stats} loading={loading} />
          )}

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
                Nenhuma estrutura cadastrada para este curso.
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
