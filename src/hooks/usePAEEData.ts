import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface PAEEData {
  id: string;
  student_name: string;
  matricula: string;
  course_name: string;
  nivel: string;
  formacao: string;
  year: number;
  semester: number;
  escolaridade_completa: string;
  periodo_letivo: string;
}

export const usePAEEData = (paeeId: string) => {
  const [paeeData, setPaeeData] = useState<PAEEData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPAEEData = async () => {
      if (!paeeId) return;

      try {
        const { data, error } = await supabase
          .from('paees')
          .select(`
            id,
            student:users!paees_student_id_fkey(
              name,
              identifier
            ),
            course_semester:course_semesters(
              semester,
              course_year:course_years(
                year,
                course:courses(
                  name,
                  nivel,
                  formacao
                )
              )
            )
          `)
          .eq('id', paeeId)
          .single();

        if (error) throw error;

        const student = data.student as any;
        const semester = data.course_semester as any;
        const year = semester.course_year;
        const course = year.course;

        const escolaridadeCompleta = `${course.name} - ${course.nivel} ${course.formacao} - ${year.year} - ${semester.semester}º Semestre`;
        const periodoLetivo = `${year.year}.${semester.semester}`;

        setPaeeData({
          id: data.id,
          student_name: student.name,
          matricula: student.identifier,
          course_name: course.name,
          nivel: course.nivel,
          formacao: course.formacao,
          year: year.year,
          semester: semester.semester,
          escolaridade_completa: escolaridadeCompleta,
          periodo_letivo: periodoLetivo
        });
      } catch (err: any) {
        console.error('Erro ao buscar dados do PAEE:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPAEEData();
  }, [paeeId]);

  return { paeeData, loading, error };
};
