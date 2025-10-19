import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useNavigate } from 'react-router-dom';

interface PAEEFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface Group {
  id: string;
  name: string;
}

interface Student {
  id: string;
  name: string;
  identifier: string;
}

interface CourseYear {
  id: string;
  year: number;
}

interface CourseSemester {
  id: string;
  semester: number;
}

interface Course {
  id: string;
  name: string;
  years?: CourseYear[];
}

export const PAEEForm: React.FC<PAEEFormProps> = ({
  open,
  onOpenChange
}) => {
  const [selectedGroup, setSelectedGroup] = useState<string>('');
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [selectedYear, setSelectedYear] = useState<string>('');
  const [selectedSemester, setSelectedSemester] = useState<string>('');
  const [groups, setGroups] = useState<Group[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [semesters, setSemesters] = useState<CourseSemester[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const { toast} = useToast();
  const navigate = useNavigate();

  // Carregar grupos
  useEffect(() => {
    loadGroups();
  }, []);

  // Carregar estudantes quando o grupo for selecionado
  useEffect(() => {
    if (selectedGroup) {
      loadStudents(selectedGroup);
      loadCourses(selectedGroup);
    } else {
      setStudents([]);
      setCourses([]);
      setSelectedStudent('');
      setSelectedCourse('');
    }
  }, [selectedGroup]);

  const loadGroups = async () => {
    try {
      const { data, error } = await supabase
        .from('groups')
        .select('id, name')
        .order('name');

      if (error) throw error;
      setGroups(data || []);
    } catch (error: any) {
      console.error('Erro ao carregar grupos:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar grupos",
        description: error.message,
      });
    }
  };

  const loadStudents = async (groupId: string) => {
    setLoadingStudents(true);
    try {
      // Buscar o perfil "Estudantes" do grupo
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('group_id', groupId)
        .eq('name', 'Estudantes')
        .single();

      if (profileError) {
        console.error('Perfil "Estudantes" não encontrado:', profileError);
        setStudents([]);
        return;
      }

      // Buscar usuários que estão no perfil "Estudantes"
      const { data, error } = await supabase
        .from('user_profiles')
        .select(`
          user:users!user_profiles_user_id_fkey(
            id, name, identifier,
            user_bonds!inner(type, active)
          )
        `)
        .eq('profile_id', profileData.id)
        .eq('user.user_bonds.type', 'Estudante')
        .eq('user.user_bonds.active', true);

      if (error) throw error;

      const studentsData = data
        ?.map(up => up.user)
        .filter(user => user) || [];

      setStudents(studentsData as Student[]);
    } catch (error: any) {
      console.error('Erro ao carregar estudantes:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar estudantes",
        description: error.message,
      });
    } finally {
      setLoadingStudents(false);
    }
  };

  const loadCourses = async (groupId: string) => {
    setLoadingCourses(true);
    try {
      const { data, error } = await supabase
        .from('courses')
        .select(`
          id, 
          name,
          years:course_years(
            id,
            year,
            semesters:course_semesters(id, semester)
          )
        `)
        .eq('group_id', groupId)
        .eq('active', true);

      if (error) throw error;
      setCourses(data as Course[] || []);
    } catch (error: any) {
      console.error('Erro ao carregar cursos:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar cursos",
        description: error.message,
      });
    } finally {
      setLoadingCourses(false);
    }
  };

  // Atualizar semestres quando selecionar curso e ano
  useEffect(() => {
    if (selectedCourse && selectedYear) {
      const course = courses.find(c => c.id === selectedCourse);
      const year = course?.years?.find(y => y.id === selectedYear);
      setSemesters((year as any)?.semesters || []);
    } else {
      setSemesters([]);
    }
  }, [selectedCourse, selectedYear, courses]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedGroup || !selectedStudent || !selectedSemester) {
      toast({
        variant: "destructive",
        title: "Campos obrigatórios",
        description: "Por favor, preencha todos os campos.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // Buscar o usuário atual
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('Usuário não autenticado');
      }

      // Buscar o ID do usuário na tabela users
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('id')
        .eq('email', user.email)
        .single();

      if (userError) throw userError;

      // Etapa 8.2: Validar conflito ANTES de criar o PAEE
      const { data: courseYearData } = await supabase
        .from('course_semesters')
        .select('course_year:course_years!inner(course_id)')
        .eq('id', selectedSemester)
        .single();

      const courseId = courseYearData?.course_year?.course_id;

      // Verificar se o estudante é docente/coordenador neste curso
      if (courseId) {
        const { data: isTeacher } = await supabase
          .rpc('user_is_teacher_in_course', {
            p_user_id: selectedStudent,
            p_course_id: courseId
          });

        if (isTeacher) {
          toast({
            variant: "destructive",
            title: "Conflito de vínculo",
            description: "Este usuário é docente ou coordenador neste curso e não pode ser adicionado como estudante.",
          });
          setIsSubmitting(false);
          return;
        }
      }

      // Criar o PAEE
      const { data: paeeData, error: paeeError } = await supabase
        .from('paees')
        .insert({
          group_id: selectedGroup,
          student_id: selectedStudent,
          course_semester_id: selectedSemester,
          created_by: userData.id,
          status: 'Em elaboração'
        })
        .select()
        .single();

      if (paeeError) throw paeeError;

      toast({
        title: "PAEE criado",
        description: "PAEE criado com sucesso. Você será redirecionado para o preenchimento.",
      });

      onOpenChange(false);
      
      // Redirecionar para a página de módulos PAEE
      navigate(`/paees/${paeeData.id}`);
    } catch (error: any) {
      console.error('Erro ao criar PAEE:', error);
      toast({
        variant: "destructive",
        title: "Erro ao criar PAEE",
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      // Resetar formulário ao fechar
      setSelectedGroup('');
      setSelectedStudent('');
      setSelectedCourse('');
      setStudents([]);
      setCourses([]);
    }
    onOpenChange(open);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Criar Novo PAEE</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="group">Grupo *</Label>
            <Select value={selectedGroup} onValueChange={setSelectedGroup}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione um grupo" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {groups.map(group => (
                    <SelectItem key={group.id} value={group.id}>
                      {group.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="student">Estudante *</Label>
            <Select 
              value={selectedStudent} 
              onValueChange={setSelectedStudent}
              disabled={!selectedGroup || loadingStudents}
            >
              <SelectTrigger>
                <SelectValue placeholder={
                  loadingStudents 
                    ? "Carregando estudantes..." 
                    : !selectedGroup 
                      ? "Selecione um grupo primeiro" 
                      : "Selecione um estudante"
                } />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {students.map(student => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.name} - {student.identifier}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="course">Curso *</Label>
            <Select 
              value={selectedCourse} 
              onValueChange={(value) => {
                setSelectedCourse(value);
                setSelectedYear('');
                setSelectedSemester('');
              }}
              disabled={!selectedGroup || loadingCourses}
            >
              <SelectTrigger>
                <SelectValue placeholder={
                  loadingCourses 
                    ? "Carregando cursos..." 
                    : !selectedGroup 
                      ? "Selecione um grupo primeiro" 
                      : "Selecione um curso"
                } />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {courses.map(course => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="year">Ano *</Label>
            <Select 
              value={selectedYear} 
              onValueChange={(value) => {
                setSelectedYear(value);
                setSelectedSemester('');
              }}
              disabled={!selectedCourse}
            >
              <SelectTrigger>
                <SelectValue placeholder={
                  !selectedCourse 
                    ? "Selecione um curso primeiro" 
                    : "Selecione o ano"
                } />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {courses.find(c => c.id === selectedCourse)?.years?.map(year => (
                    <SelectItem key={year.id} value={year.id}>
                      {year.year}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="semester">Semestre *</Label>
            <Select 
              value={selectedSemester} 
              onValueChange={setSelectedSemester}
              disabled={!selectedYear}
            >
              <SelectTrigger>
                <SelectValue placeholder={
                  !selectedYear 
                    ? "Selecione um ano primeiro" 
                    : semesters.length === 0 
                      ? "Nenhum semestre disponível"
                      : "Selecione o semestre"
                } />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {semesters.map(semester => (
                    <SelectItem key={semester.id} value={semester.id}>
                      {semester.semester}º Semestre
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => handleOpenChange(false)} 
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              className="bg-brasil-green hover:bg-brasil-green/90" 
              disabled={isSubmitting}
            >
              {isSubmitting ? "Criando..." : "Criar PAEE"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
