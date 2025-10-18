
import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import CoursesHeader from '@/components/courses/CoursesHeader';
import CoursesTable from '@/components/courses/CoursesTable';
import CourseForm from '@/components/courses/CourseForm';
import CourseHierarchyManager from '@/components/courses/CourseHierarchyManager';
import DeleteCourseDialog from '@/components/courses/DeleteCourseDialog';
import { useCourses, Course } from '@/hooks/useCourses';
import { usePermissionGroups } from '@/hooks/usePermissionGroups';
import MainLayout from '@/components/layout/MainLayout';
import { useToast } from '@/hooks/use-toast';

const Courses: React.FC = () => {
  const { 
    courses, 
    loading, 
    createCourse, 
    updateCourse, 
    deleteCourse,
    addYear,
    addSemester,
    removeYear,
    removeSemester
  } = useCourses();
  const { groups } = usePermissionGroups();
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showHierarchyManager, setShowHierarchyManager] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const { toast } = useToast();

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
          <CoursesTable
            courses={courses}
            loading={loading}
            onManageHierarchy={handleManageHierarchy}
            onEdit={handleEditCourse}
            onDelete={handleDeleteCourse}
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
