
import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import CoursesHeader from '@/components/courses/CoursesHeader';
import CourseFilters from '@/components/courses/CourseFilters';
import CoursesTable from '@/components/courses/CoursesTable';
import CourseForm from '@/components/courses/CourseForm';
import DeleteCourseDialog from '@/components/courses/DeleteCourseDialog';
import CourseDetailsDialog from '@/components/courses/CourseDetailsDialog';
import ManageCourseDisciplinesDialog from '@/components/courses/ManageCourseDisciplinesDialog';
import { useCourses, Course } from '@/hooks/useCourses';
import { useDisciplines } from '@/hooks/useDisciplines';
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
    filterCourses,
    selectedYear,
    selectedSemester,
    getAvailableYears
  } = useCourses();
  
  const { disciplines } = useDisciplines();
  const { groups } = usePermissionGroups();
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showManageDisciplinesDialog, setShowManageDisciplinesDialog] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const { toast } = useToast();

  const handleAddCourse = () => {
    setSelectedCourse(null);
    setShowCourseForm(true);
  };

  const handleViewCourse = (course: Course) => {
    setSelectedCourse(course);
    setShowDetailsDialog(true);
  };

  const handleEditCourse = (course: Course) => {
    setSelectedCourse(course);
    setShowCourseForm(true);
  };

  const handleDeleteCourse = (course: Course) => {
    setSelectedCourse(course);
    setShowDeleteDialog(true);
  };

  const handleManageDisciplines = (course: Course) => {
    setSelectedCourse(course);
    setShowManageDisciplinesDialog(true);
  };

  const handleSaveCourse = async (name: string, year: number, semester: number, groupId: string | null) => {
    if (selectedCourse) {
      // Update existing course
      await updateCourse(selectedCourse.id, name, year, semester, groupId);
    } else {
      // Create new course
      await createCourse(name, year, semester, groupId);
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

  const handleFilterChange = (year: number | null, semester: number | null) => {
    filterCourses(year, semester);
  };

  return (
    <MainLayout>
      <div className="space-y-4 sm:space-y-6">
        <CoursesHeader onAddClick={handleAddCourse} />
        
        <Card className="p-4 sm:p-6">
          <CourseFilters
            selectedYear={selectedYear}
            selectedSemester={selectedSemester}
            availableYears={getAvailableYears()}
            onFilterChange={handleFilterChange}
          />
        </Card>

        <Card className="p-4 sm:p-6">
          <CoursesTable
            courses={courses}
            loading={loading}
            onView={handleViewCourse}
            onEdit={handleEditCourse}
            onDelete={handleDeleteCourse}
            onManageDisciplines={handleManageDisciplines}
          />
        </Card>

        <CourseForm
          open={showCourseForm}
          onClose={() => setShowCourseForm(false)}
          onSave={handleSaveCourse}
          course={selectedCourse}
          availableYears={getAvailableYears()}
          groups={groups}
        />

        <CourseDetailsDialog
          open={showDetailsDialog}
          onOpenChange={setShowDetailsDialog}
          course={selectedCourse}
        />

        <ManageCourseDisciplinesDialog
          open={showManageDisciplinesDialog}
          onOpenChange={setShowManageDisciplinesDialog}
          course={selectedCourse}
          disciplines={disciplines}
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
