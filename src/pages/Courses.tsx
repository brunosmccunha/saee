
import React, { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import CoursesHeader from '@/components/courses/CoursesHeader';
import CoursesTable from '@/components/courses/CoursesTable';
import CoursesFilters from '@/components/courses/CoursesFilters';
import CourseForm from '@/components/courses/CourseForm';
import CourseHierarchyManager from '@/components/courses/CourseHierarchyManager';
import DeleteCourseDialog from '@/components/courses/DeleteCourseDialog';
import { useCourses, Course } from '@/hooks/useCourses';
import { usePermissionGroups } from '@/hooks/usePermissionGroups';
import { useUserGroup } from '@/context/UserGroupContext';
import MainLayout from '@/components/layout/MainLayout';
import { useToast } from '@/hooks/use-toast';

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
  const [showHierarchyManager, setShowHierarchyManager] = useState(false);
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
    setShowHierarchyManager(true);
  };

  const handleEditCourse = (course: Course) => {
    setSelectedCourse(course);
    setShowCourseForm(true);
  };

  const handleDeleteCourse = (course: Course) => {
    setSelectedCourse(course);
    setShowDeleteDialog(true);
  };

  const handleSaveCourse = async (name: string, groupId: string | null, nivel: string | null, formacao: string | null) => {
    if (selectedCourse) {
      await updateCourse(selectedCourse.id, name, groupId, nivel, formacao);
    } else {
      await createCourse(name, groupId, nivel, formacao);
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

        <CourseHierarchyManager
          open={showHierarchyManager}
          onOpenChange={setShowHierarchyManager}
          course={selectedCourse}
          onAddYear={addYear}
          onAddSemester={addSemester}
          onRemoveYear={removeYear}
          onRemoveSemester={removeSemester}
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
