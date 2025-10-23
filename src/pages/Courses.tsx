
import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import CoursesHeader from '@/components/courses/CoursesHeader';
import CoursesTable from '@/components/courses/CoursesTable';
import CoursesFilters from '@/components/courses/CoursesFilters';
import CourseForm from '@/components/courses/CourseForm';
import DeleteCourseDialog from '@/components/courses/DeleteCourseDialog';
import { ImprovedTreeView } from '@/components/courses/hierarchy/ImprovedTreeView';
import { QuickAddYear } from '@/components/courses/hierarchy/QuickAddYear';
import { QuickAddSemester } from '@/components/courses/hierarchy/QuickAddSemester';
import { QuickAddDiscipline } from '@/components/courses/hierarchy/QuickAddDiscipline';
import { useCourses, Course } from '@/hooks/useCourses';
import { usePermissionGroups } from '@/hooks/usePermissionGroups';
import { useUserGroup } from '@/context/UserGroupContext';
import MainLayout from '@/components/layout/MainLayout';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { CourseYear, CourseSemester } from '@/types/courseTypes';
import { Discipline } from '@/types/courseTypes';

const Courses: React.FC = () => {
  const { 
    courses, 
    loading, 
    createCourse, 
    updateCourse, 
    toggleCourseStatus,
    deleteCourse,
    addYear,
    addSemester,
    removeYear,
    removeSemester
  } = useCourses();
  const { groups } = usePermissionGroups();
  const { userGroupId, isGlobalAdmin } = useUserGroup();
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showHierarchyViewer, setShowHierarchyViewer] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [nivelFilter, setNivelFilter] = useState('all');
  const [formacaoFilter, setFormacaoFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const { toast } = useToast();
  
  // Estados para dialogs de adição rápida
  const [showAddYear, setShowAddYear] = useState(false);
  const [showAddSemester, setShowAddSemester] = useState(false);
  const [showAddDiscipline, setShowAddDiscipline] = useState(false);
  const [addSemesterYearId, setAddSemesterYearId] = useState<string>('');
  const [addDisciplineSemesterId, setAddDisciplineSemesterId] = useState<string>('');

  const filteredCourses = useMemo(() => {
    return courses.filter(course => {
      // Admins globais veem tudo, outros veem apenas do seu grupo
      const matchesGroup = isGlobalAdmin || !userGroupId || course.group_id === userGroupId || course.group_id === null;
      const matchesSearch = course.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesNivel = nivelFilter === 'all' || course.nivel === nivelFilter;
      const matchesFormacao = formacaoFilter === 'all' || course.formacao === formacaoFilter;
      const matchesStatus = statusFilter === 'all' || 
        (statusFilter === 'active' && course.active) || 
        (statusFilter === 'inactive' && !course.active);
      
      return matchesGroup && matchesSearch && matchesNivel && matchesFormacao && matchesStatus;
    });
  }, [courses, isGlobalAdmin, userGroupId, searchTerm, nivelFilter, formacaoFilter, statusFilter]);

  const handleAddCourse = () => {
    setSelectedCourse(null);
    setShowCourseForm(true);
  };

  const handleManageHierarchy = (course: Course) => {
    setSelectedCourse(course);
    setShowHierarchyViewer(true);
  };

  const handleEditCourse = (course: Course) => {
    setSelectedCourse(course);
    setShowCourseForm(true);
  };

  const handleDeleteCourse = (course: Course) => {
    setSelectedCourse(course);
    setShowDeleteDialog(true);
  };

  const handleSaveCourse = async (name: string, groupId: string | null, nivel: string | null, formacao: string | null, coordenadorId: string | null) => {
    if (selectedCourse) {
      await updateCourse(selectedCourse.id, name, groupId, nivel, formacao, coordenadorId);
    } else {
      await createCourse(name, groupId, nivel, formacao, coordenadorId);
    }
  };

  const handleToggleStatus = async (course: Course) => {
    await toggleCourseStatus(course.id, !course.active);
  };

  const handleConfirmDelete = async () => {
    if (!selectedCourse) return;
    
    const success = await deleteCourse(selectedCourse.id);
    if (success) {
      setShowDeleteDialog(false);
      setSelectedCourse(null);
    }
  };

  const handleToggleDisciplineStatus = async (id: string, active: boolean) => {
    const { error } = await supabase
      .from('disciplines')
      .update({ active })
      .eq('id', id);
    if (error) throw error;
  };

  const handleRemoveDiscipline = async (id: string): Promise<boolean> => {
    // Verificar se tem docentes antes de remover
    const { data: teachers } = await supabase
      .from('user_disciplines')
      .select('id')
      .eq('discipline_id', id);
    
    if (teachers && teachers.length > 0) {
      throw new Error('Não é possível remover disciplina com docentes cadastrados');
    }
    
    const { error } = await supabase
      .from('course_disciplines')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    return true;
  };

  const handleRemoveTeacher = async (teacherId: string): Promise<boolean> => {
    const { error } = await supabase
      .from('user_disciplines')
      .delete()
      .eq('id', teacherId);
    
    if (error) throw error;
    return true;
  };

  // Handlers para TreeView
  const handleAddYearClick = () => {
    setShowAddYear(true);
  };

  const handleAddSemesterClick = (yearId: string) => {
    setAddSemesterYearId(yearId);
    setShowAddSemester(true);
  };

  const handleAddDisciplineClick = (semesterId: string, turno?: string) => {
    setAddDisciplineSemesterId(semesterId);
    setShowAddDiscipline(true);
  };

  const handleAddYearSubmit = async (year: number) => {
    if (!selectedCourse) return;
    await addYear(selectedCourse.id, year);
  };

  const handleAddSemesterSubmit = async (semester: number, turnos: string[], copyFromPrevious: boolean, previousSemesterId?: string) => {
    await addSemester(addSemesterYearId, semester, turnos, copyFromPrevious, previousSemesterId);
  };

  const handleAddDisciplineSubmit = async (disciplineId: string) => {
    const { error } = await supabase
      .from('course_disciplines')
      .insert({
        course_semester_id: addDisciplineSemesterId,
        discipline_id: disciplineId
      });
    
    if (error) throw error;
  };

  const handleToggleYearStatus = async (id: string, active: boolean) => {
    const { error } = await supabase
      .from('course_years')
      .update({ active })
      .eq('id', id);
    if (error) {
      toast({
        variant: "destructive",
        title: "Erro ao atualizar status",
        description: error.message
      });
    }
  };

  const handleToggleSemesterStatus = async (id: string, active: boolean) => {
    const { error } = await supabase
      .from('course_semesters')
      .update({ active })
      .eq('id', id);
    if (error) {
      toast({
        variant: "destructive",
        title: "Erro ao atualizar status",
        description: error.message
      });
    }
  };

  const handleRemoveDisciplineFromSemester = async (disciplineId: string, semesterId: string) => {
    const { error } = await supabase
      .from('course_disciplines')
      .delete()
      .eq('discipline_id', disciplineId)
      .eq('course_semester_id', semesterId);
    
    if (error) {
      toast({
        variant: "destructive",
        title: "Erro ao remover disciplina",
        description: error.message
      });
    } else {
      toast({
        title: "Disciplina removida com sucesso"
      });
    }
  };

  const getExistingYears = () => {
    return selectedCourse?.years?.map(y => y.year) || [];
  };

  const getExistingSemesters = (yearId: string) => {
    const year = selectedCourse?.years?.find(y => y.id === yearId);
    return year?.semesters?.map(s => s.semester) || [];
  };

  const getPreviousSemesters = (yearId: string) => {
    const year = selectedCourse?.years?.find(y => y.id === yearId);
    return year?.semesters?.map(s => ({ id: s.id, semester: s.semester })) || [];
  };

  return (
    <MainLayout>
      <div className="space-y-4 sm:space-y-6">
        <CoursesHeader onAddClick={handleAddCourse} />

        <Card className="p-4 sm:p-6">
          <CoursesFilters
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            nivelFilter={nivelFilter}
            onNivelFilterChange={setNivelFilter}
            formacaoFilter={formacaoFilter}
            onFormacaoFilterChange={setFormacaoFilter}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
          />
          <CoursesTable
            courses={filteredCourses}
            loading={loading}
            onManageHierarchy={handleManageHierarchy}
            onEdit={handleEditCourse}
            onDelete={handleDeleteCourse}
            onToggleStatus={handleToggleStatus}
          />
        </Card>

        <CourseForm
          open={showCourseForm}
          onClose={() => setShowCourseForm(false)}
          onSave={handleSaveCourse}
          course={selectedCourse}
          groups={groups}
        />

        {showHierarchyViewer && selectedCourse && (
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Estrutura de {selectedCourse.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <ImprovedTreeView
                course={selectedCourse}
                onAddYear={handleAddYearClick}
                onAddSemester={handleAddSemesterClick}
                onAddDiscipline={handleAddDisciplineClick}
                onToggleYearStatus={handleToggleYearStatus}
                onToggleSemesterStatus={handleToggleSemesterStatus}
                onToggleDisciplineStatus={handleToggleDisciplineStatus}
                onRemoveYear={removeYear}
                onRemoveSemester={removeSemester}
                onRemoveDiscipline={handleRemoveDisciplineFromSemester}
              />
            </CardContent>
          </Card>
        )}

        <QuickAddYear
          isOpen={showAddYear}
          onClose={() => setShowAddYear(false)}
          onAdd={handleAddYearSubmit}
          existingYears={getExistingYears()}
        />

        <QuickAddSemester
          isOpen={showAddSemester}
          onClose={() => setShowAddSemester(false)}
          onAdd={handleAddSemesterSubmit}
          yearId={addSemesterYearId}
          existingSemesters={getExistingSemesters(addSemesterYearId)}
          previousSemesters={getPreviousSemesters(addSemesterYearId)}
        />

        <QuickAddDiscipline
          isOpen={showAddDiscipline}
          onClose={() => setShowAddDiscipline(false)}
          onAdd={handleAddDisciplineSubmit}
          semesterId={addDisciplineSemesterId}
          groupId={selectedCourse?.group_id || null}
        />

        <DeleteCourseDialog
          open={showDeleteDialog}
          onOpenChange={setShowDeleteDialog}
          onDelete={handleConfirmDelete}
          course={selectedCourse}
        />
      </div>
    </MainLayout>
  );
};

export default Courses;
