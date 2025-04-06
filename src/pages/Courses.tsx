
import React, { useState, useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { 
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Eye, Pencil, Trash } from 'lucide-react';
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
import CourseForm from '@/components/courses/CourseForm';
import { useCourses, Course } from '@/hooks/useCourses';
import { useGroups } from '@/hooks/permissionGroups/useGroups';

const Courses: React.FC = () => {
  const {
    courses,
    loading,
    selectedYear,
    selectedSemester,
    createCourse,
    updateCourse,
    deleteCourse,
    filterCourses,
    getAvailableYears
  } = useCourses();

  const { groups, fetchGroups } = useGroups();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);

  const availableYears = getAvailableYears();

  useEffect(() => {
    // Carrega os grupos ao montar o componente
    fetchGroups();
  }, []);

  const handleCreate = async (name: string, year: number, semester: number, groupId: string | null) => {
    await createCourse(name, year, semester, groupId);
  };

  const handleUpdate = async (name: string, year: number, semester: number, groupId: string | null) => {
    if (selectedCourse) {
      await updateCourse(selectedCourse.id, name, year, semester, groupId);
    }
  };

  const handleDelete = async () => {
    if (courseToDelete) {
      await deleteCourse(courseToDelete.id);
      setCourseToDelete(null);
    }
    setIsDeleteDialogOpen(false);
  };

  const handleYearFilter = (value: string) => {
    filterCourses(value === 'all' ? null : parseInt(value, 10), selectedSemester);
  };

  const handleSemesterFilter = (value: string) => {
    filterCourses(selectedYear, value === 'all' ? null : parseInt(value, 10));
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Cursos</h1>
            <p className="text-muted-foreground">
              Cadastre e gerencie os cursos disponíveis no sistema.
            </p>
          </div>
          <Button
            onClick={() => {
              setSelectedCourse(null);
              setIsFormOpen(true);
            }}
            className="bg-brasil-green hover:bg-brasil-green/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Adicionar Curso
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filtrar Cursos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="w-full sm:w-1/2">
                <Select
                  value={selectedYear ? selectedYear.toString() : 'all'}
                  onValueChange={handleYearFilter}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Filtrar por ano" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="all">Todos os anos</SelectItem>
                      {availableYears.map(year => (
                        <SelectItem key={year} value={year.toString()}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className="w-full sm:w-1/2">
                <Select
                  value={selectedSemester ? selectedSemester.toString() : 'all'}
                  onValueChange={handleSemesterFilter}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Filtrar por semestre" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="all">Todos os semestres</SelectItem>
                      <SelectItem value="1">1º Semestre</SelectItem>
                      <SelectItem value="2">2º Semestre</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome do Curso</TableHead>
                <TableHead>Ano</TableHead>
                <TableHead>Semestre</TableHead>
                <TableHead>Grupo</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {courses.length > 0 ? (
                courses.map(course => (
                  <TableRow key={course.id}>
                    <TableCell className="font-medium">{course.name}</TableCell>
                    <TableCell>{course.year}</TableCell>
                    <TableCell>{course.semester}º</TableCell>
                    <TableCell>{course.group?.name || 'Nenhum'}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="icon">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={() => {
                            setSelectedCourse(course);
                            setIsFormOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={() => {
                            setCourseToDelete(course);
                            setIsDeleteDialogOpen(true);
                          }}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    {loading ? 'Carregando cursos...' : 'Nenhum curso encontrado com os critérios de filtro.'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <CourseForm
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={selectedCourse ? handleUpdate : handleCreate}
        course={selectedCourse}
        availableYears={availableYears}
        groups={groups}
      />

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Curso</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o curso "{courseToDelete?.name}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </MainLayout>
  );
};

export default Courses;
