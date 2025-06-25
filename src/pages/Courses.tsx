
import React, { useState, useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { useCourses } from '@/hooks/useCourses';
import { useGroups } from '@/hooks/permissionGroups/useGroups';
import { Course } from '@/types/courseTypes';
import CourseForm from '@/components/courses/CourseForm';
import CoursesHeader from '@/components/courses/CoursesHeader';
import CourseFilters from '@/components/courses/CourseFilters';
import CoursesTable from '@/components/courses/CoursesTable';
import DeleteCourseDialog from '@/components/courses/DeleteCourseDialog';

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

  const handleAddCourse = () => {
    setSelectedCourse(null);
    setIsFormOpen(true);
  };

  const handleEditCourse = (course: Course) => {
    setSelectedCourse(course);
    setIsFormOpen(true);
  };

  const handleDeleteCourse = (course: Course) => {
    setCourseToDelete(course);
    setIsDeleteDialogOpen(true);
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="space-y-4">
          <CoursesHeader onAddClick={handleAddCourse} />

          <CourseFilters
            selectedYear={selectedYear}
            selectedSemester={selectedSemester}
            handleYearFilter={handleYearFilter}
            handleSemesterFilter={handleSemesterFilter}
            availableYears={availableYears}
          />
        </div>

        <div className="overflow-x-auto">
          <CoursesTable
            courses={courses}
            loading={loading}
            onEdit={handleEditCourse}
            onDelete={handleDeleteCourse}
          />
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

      <DeleteCourseDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onDelete={handleDelete}
        course={courseToDelete}
      />
    </MainLayout>
  );
};

export default Courses;
