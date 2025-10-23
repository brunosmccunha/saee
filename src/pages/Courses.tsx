import React, { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import CoursesHeader from '@/components/courses/CoursesHeader';
import CoursesTable from '@/components/courses/CoursesTable';
import CoursesFilters from '@/components/courses/CoursesFilters';
import CourseForm from '@/components/courses/CourseForm';
import DeleteCourseDialog from '@/components/courses/DeleteCourseDialog';
import { useCourses, Course } from '@/hooks/useCourses';
import { usePermissionGroups } from '@/hooks/usePermissionGroups';
import { useUserGroup } from '@/context/UserGroupContext';
import MainLayout from '@/components/layout/MainLayout';

const Courses: React.FC = () => {
  const { 
    courses, 
    loading, 
    createCourse, 
    updateCourse, 
    toggleCourseStatus,
    deleteCourse,
  } = useCourses();
  
  const { groups } = usePermissionGroups();
  const { userGroupId, isGlobalAdmin } = useUserGroup();
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [nivelFilter, setNivelFilter] = useState('all');
  const [formacaoFilter, setFormacaoFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredCourses = useMemo(() => {
    return courses.filter(course => {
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

  const handleSelectCourse = (course: Course) => {
    setSelectedCourse(course);
  };

  const handleEditCourse = (course: Course) => {
    setSelectedCourse(course);
    setShowCourseForm(true);
  };

  const handleDeleteCourse = (course: Course) => {
    setSelectedCourse(course);
    setShowDeleteDialog(true);
  };

  const handleSaveCourse = async (name: string, groupId: string | null, nivel: string | null, formacao: string | null, coordenadorId: string | null, turnos: string[] | null) => {
    if (selectedCourse) {
      await updateCourse(selectedCourse.id, name, groupId, nivel, formacao, coordenadorId, turnos);
    } else {
      await createCourse(name, groupId, nivel, formacao, coordenadorId, turnos);
    }
    setShowCourseForm(false);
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
      <div className="space-y-6">
        <CoursesHeader onAddClick={handleAddCourse} />
        
        <Card className="p-6">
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
        </Card>

        <Card className="p-6">
          <CoursesTable
            courses={filteredCourses}
            selectedCourseId={selectedCourse?.id}
            onSelectCourse={handleSelectCourse}
            onEdit={handleEditCourse}
            onDelete={handleDeleteCourse}
            onToggleStatus={handleToggleStatus}
            loading={loading}
          />
        </Card>
      </div>

      {showCourseForm && (
        <CourseForm
          open={showCourseForm}
          onClose={() => {
            setShowCourseForm(false);
            setSelectedCourse(null);
          }}
          onSave={handleSaveCourse}
          course={selectedCourse}
          groups={groups}
        />
      )}

      <DeleteCourseDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onDelete={handleConfirmDelete}
        course={selectedCourse}
      />
    </MainLayout>
  );
};

export default Courses;
