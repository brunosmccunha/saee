
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export interface Course {
  id: string;
  name: string;
  year: number;
  semester: number;
  group_id: string | null;
  created_at: string;
  updated_at: string;
  group?: {
    id: string;
    name: string;
  } | null;
}

export const useCourses = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<number | null>(null);
  const { toast } = useToast();

  // Fetch all courses or filter by year and semester
  const fetchCourses = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('courses')
        .select('*, group:groups(id, name)')
        .order('year', { ascending: false })
        .order('semester');
      
      if (selectedYear) {
        query = query.eq('year', selectedYear);
      }
      
      if (selectedSemester) {
        query = query.eq('semester', selectedSemester);
      }
      
      const { data, error } = await query;

      if (error) throw error;
      
      // Safely transform the data to match our Course type by checking for errors
      const formattedCourses: Course[] = data?.map(item => {
        // Create a base course object
        const course: Course = {
          id: item.id,
          name: item.name,
          year: item.year,
          semester: item.semester,
          group_id: item.group_id,
          created_at: item.created_at,
          updated_at: item.updated_at,
          group: null // Default to null
        };
        
        // Only set the group if it exists and is not an error object
        if (item.group && typeof item.group === 'object' && !('error' in item.group)) {
          course.group = {
            id: item.group.id,
            name: item.group.name
          };
        }
        
        return course;
      }) || [];
      
      setCourses(formattedCourses);
    } catch (error: any) {
      console.error('Error fetching courses:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar cursos",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  // Create a new course
  const createCourse = async (name: string, year: number, semester: number, groupId: string | null) => {
    try {
      console.log('Creating course with data:', { name, year, semester, group_id: groupId });
      
      const { data, error } = await supabase
        .from('courses')
        .insert([{ name, year, semester, group_id: groupId }])
        .select();

      if (error) {
        console.error('Supabase error creating course:', error);
        throw error;
      }
      
      toast({
        title: "Curso criado",
        description: `Curso ${name} criado com sucesso`,
      });
      
      await fetchCourses();
      return data?.[0] || null;
    } catch (error: any) {
      console.error('Error creating course:', error);
      toast({
        variant: "destructive",
        title: "Erro ao criar curso",
        description: error.message,
      });
      return null;
    }
  };

  // Update a course
  const updateCourse = async (id: string, name: string, year: number, semester: number, groupId: string | null) => {
    try {
      console.log('Updating course with data:', { id, name, year, semester, group_id: groupId });
      
      const { error } = await supabase
        .from('courses')
        .update({ name, year, semester, group_id: groupId })
        .eq('id', id);

      if (error) {
        console.error('Supabase error updating course:', error);
        throw error;
      }
      
      toast({
        title: "Curso atualizado",
        description: `Curso ${name} atualizado com sucesso`,
      });
      
      await fetchCourses();
      return true;
    } catch (error: any) {
      console.error('Error updating course:', error);
      toast({
        variant: "destructive",
        title: "Erro ao atualizar curso",
        description: error.message,
      });
      return false;
    }
  };

  // Delete a course
  const deleteCourse = async (id: string) => {
    try {
      const { error } = await supabase
        .from('courses')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Curso excluído",
        description: "Curso excluído com sucesso",
      });
      
      await fetchCourses();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao excluir curso",
        description: error.message,
      });
      return false;
    }
  };

  // Filter courses by year and semester
  const filterCourses = (year: number | null, semester: number | null) => {
    setSelectedYear(year);
    setSelectedSemester(semester);
  };

  // Generate available years (from current year back 10 years)
  const getAvailableYears = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = 0; i <= 10; i++) {
      years.push(currentYear - i);
    }
    return years;
  };

  // Load courses when the hook is first used or filters change
  useEffect(() => {
    fetchCourses();
  }, [selectedYear, selectedSemester]);

  return {
    courses,
    loading,
    selectedYear,
    selectedSemester,
    fetchCourses,
    createCourse,
    updateCourse,
    deleteCourse,
    filterCourses,
    getAvailableYears
  };
};
