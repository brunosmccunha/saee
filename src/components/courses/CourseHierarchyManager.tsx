import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Plus, ChevronRight, Copy } from 'lucide-react';
import { Course, CourseYear, CourseSemester } from '@/types/courseTypes';
import { Checkbox } from '@/components/ui/checkbox';
import CourseDisciplinesManager from './CourseDisciplinesManager';

interface CourseHierarchyManagerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course: Course | null;
  onAddYear: (courseId: string, year: number) => Promise<any>;
  onAddSemester: (courseYearId: string, semester: number, copyFromPrevious: boolean, previousSemesterId?: string) => Promise<any>;
}

const CourseHierarchyManager: React.FC<CourseHierarchyManagerProps> = ({
  open,
  onOpenChange,
  course,
  onAddYear,
  onAddSemester
}) => {
  const [newYear, setNewYear] = useState('');
  const [expandedYear, setExpandedYear] = useState<string | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<CourseSemester | null>(null);
  const [showDisciplines, setShowDisciplines] = useState(false);
  const [copyFromPrevious, setCopyFromPrevious] = useState(false);

  if (!course) return null;

  const handleAddYear = async () => {
    if (!newYear || !course) return;
    const yearNum = parseInt(newYear);
    if (isNaN(yearNum)) return;

    await onAddYear(course.id, yearNum);
    setNewYear('');
  };

  const handleAddSemester = async (yearId: string, semesterNum: number, previousSemesterId?: string) => {
    await onAddSemester(yearId, semesterNum, copyFromPrevious, previousSemesterId);
  };

  const getPreviousSemester = (year: CourseYear, currentSemester: number): string | undefined => {
    if (currentSemester === 2) {
      // Procurar semestre 1 do mesmo ano
      return year.semesters?.find(s => s.semester === 1)?.id;
    } else if (currentSemester === 1 && course.years) {
      // Procurar semestre 2 do ano anterior
      const previousYear = course.years.find(y => y.year === year.year - 1);
      return previousYear?.semesters?.find(s => s.semester === 2)?.id;
    }
    return undefined;
  };

  const sortedYears = course.years?.sort((a, b) => b.year - a.year) || [];

  return (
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
                        <div className="flex gap-2 mb-3">
                          {!year.semesters?.find(s => s.semester === 1) && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleAddSemester(year.id, 1, getPreviousSemester(year, 1))}
                            >
                              <Plus className="h-4 w-4 mr-1" />
                              1º Semestre
                            </Button>
                          )}
                          {!year.semesters?.find(s => s.semester === 2) && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleAddSemester(year.id, 2, getPreviousSemester(year, 2))}
                            >
                              <Plus className="h-4 w-4 mr-1" />
                              2º Semestre
                            </Button>
                          )}
                        </div>

                        {/* Lista de Semestres */}
                        <div className="space-y-2">
                          {year.semesters?.sort((a, b) => a.semester - b.semester).map((semester) => (
                            <Card key={semester.id} className="p-3 bg-muted">
                              <div className="flex items-center justify-between">
                                <span>{semester.semester}º Semestre</span>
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
  );
};

export default CourseHierarchyManager;
