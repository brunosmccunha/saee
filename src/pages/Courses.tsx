
import React, { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import CoursesHeader from '@/components/courses/CoursesHeader';
import CoursesTable from '@/components/courses/CoursesTable';
import CoursesFilters from '@/components/courses/CoursesFilters';
import CourseForm from '@/components/courses/CourseForm';
import { CourseHierarchyViewer } from '@/components/courses/CourseHierarchyViewer';
import DeleteCourseDialog from '@/components/courses/DeleteCourseDialog';
import { useCourses, Course } from '@/hooks/useCourses';
import { usePermissionGroups } from '@/hooks/usePermissionGroups';
import { useUserGroup } from '@/context/UserGroupContext';
import MainLayout from '@/components/layout/MainLayout';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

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

        <CourseHierarchyViewer
          course={selectedCourse}
          open={showHierarchyViewer}
          onOpenChange={setShowHierarchyViewer}
          onAddYear={addYear}
          onAddSemester={addSemester}
          onToggleYearStatus={async (id, active) => {
            const { data, error } = await supabase
              .from('course_years')
              .update({ active })
              .eq('id', id);
            if (error) throw error;
          }}
          onToggleSemesterStatus={async (id, active) => {
            const { data, error } = await supabase
              .from('course_semesters')
              .update({ active })
              .eq('id', id);
            if (error) throw error;
          }}
          onRemoveYear={removeYear}
          onRemoveSemester={removeSemester}
          onToggleDisciplineStatus={handleToggleDisciplineStatus}
          onRemoveDiscipline={handleRemoveDiscipline}
          onRemoveTeacher={handleRemoveTeacher}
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
