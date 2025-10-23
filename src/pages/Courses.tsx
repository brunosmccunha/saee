
import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import CoursesHeader from '@/components/courses/CoursesHeader';
import CoursesTable from '@/components/courses/CoursesTable';
import CoursesFilters from '@/components/courses/CoursesFilters';
import CourseForm from '@/components/courses/CourseForm';
import DeleteCourseDialog from '@/components/courses/DeleteCourseDialog';
import DeleteYearDialog from '@/components/courses/DeleteYearDialog';
import DeleteSemesterDialog from '@/components/courses/DeleteSemesterDialog';
import DeleteDisciplineDialog from '@/components/courses/DeleteDisciplineDialog';
import { DeleteTeacherDialog } from '@/components/courses/DeleteTeacherDialog';
import { ConfirmStatusDialog } from '@/components/courses/ConfirmStatusDialog';
import { ImprovedTreeView } from '@/components/courses/hierarchy/ImprovedTreeView';
import { QuickAddYear } from '@/components/courses/hierarchy/QuickAddYear';
import { QuickAddSemester } from '@/components/courses/hierarchy/QuickAddSemester';
import { QuickAddDiscipline } from '@/components/courses/hierarchy/QuickAddDiscipline';
import { QuickAddTeacher } from '@/components/courses/hierarchy/QuickAddTeacher';
import { EditSidePanel } from '@/components/courses/hierarchy/EditSidePanel';
import { ConfirmAddDisciplineDialog } from '@/components/courses/ConfirmAddDisciplineDialog';
import { DeleteTurnoDialog } from '@/components/courses/DeleteTurnoDialog';
import { FolderTree, BookOpen } from 'lucide-react';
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
    fetchCourses,
    createCourse, 
    updateCourse, 
    toggleCourseStatus,
    deleteCourse,
    addYear,
    addSemester,
    removeYear,
    removeSemester,
    toggleYearStatus,
    toggleSemesterStatus,
    canDeleteYear,
    canDeleteSemester,
    canDeleteDiscipline,
  } = useCourses();
  const { groups } = usePermissionGroups();
  const { userGroupId, isGlobalAdmin } = useUserGroup();
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showDeleteYear, setShowDeleteYear] = useState(false);
  const [showDeleteSemester, setShowDeleteSemester] = useState(false);
  const [showDeleteDiscipline, setShowDeleteDiscipline] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [deleteYearData, setDeleteYearData] = useState<{id: string, year: number, canDelete: boolean} | null>(null);
  const [deleteSemesterData, setDeleteSemesterData] = useState<{id: string, semester: number, canDelete: boolean} | null>(null);
  const [deleteDisciplineData, setDeleteDisciplineData] = useState<{id: string, name: string, canDelete: boolean} | null>(null);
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
  
  // Estados para adicionar docente e editar
  const [showAddTeacher, setShowAddTeacher] = useState(false);
  const [addTeacherDisciplineId, setAddTeacherDisciplineId] = useState<string>('');
  const [editingNode, setEditingNode] = useState<any>(null);
  const [editType, setEditType] = useState<'year'|'semester'|'discipline'|'teacher'|null>(null);
  const [showDeleteTeacher, setShowDeleteTeacher] = useState(false);
  const [deleteTeacherData, setDeleteTeacherData] = useState<{
    id: string;
    name: string;
    role: string;
    disciplineId: string;
    canDelete: boolean;
  } | null>(null);

  // Estados para confirmação de adição de disciplina em múltiplos turnos
  const [showConfirmAddDiscipline, setShowConfirmAddDiscipline] = useState(false);
  const [confirmDisciplineData, setConfirmDisciplineData] = useState<{
    semesterId: string;
    turno: string;
    allTurnos: string[];
  } | null>(null);
  const [pendingDisciplineData, setPendingDisciplineData] = useState<{
    name: string;
    description?: string;
  } | null>(null);

  // Estados para deletar turno
  const [showDeleteTurno, setShowDeleteTurno] = useState(false);
  const [deleteTurnoData, setDeleteTurnoData] = useState<{
    semesterId: string;
    turno: string;
    hasDisciplines: boolean;
  } | null>(null);

  // Estados para confirmação de status
  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [statusDialogData, setStatusDialogData] = useState<{
    type: 'year' | 'semester' | 'discipline' | 'teacher';
    id: string;
    disciplineId?: string; // Só para teachers
    name: string;
    currentStatus: boolean;
  } | null>(null);

  // Sincronizar selectedCourse quando courses for atualizado
  useEffect(() => {
    if (selectedCourse) {
      const updatedCourse = courses.find(c => c.id === selectedCourse.id);
      if (updatedCourse) {
        setSelectedCourse(updatedCourse);
      }
    }
  }, [courses, selectedCourse]);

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
    let discipline: Discipline | undefined;
    selectedCourse?.years?.forEach(y => {
      y.semesters?.forEach(s => {
        const found = s.disciplines?.find(d => d.id === id);
        if (found) discipline = found;
      });
    });
    
    if (!discipline) return;
    
    setStatusDialogData({
      type: 'discipline',
      id,
      name: discipline.name,
      currentStatus: discipline.active
    });
    setShowStatusDialog(true);
  };

  const handleRemoveYearClick = async (yearId: string) => {
    const year = selectedCourse?.years?.find(y => y.id === yearId);
    if (!year) return;
    
    const canDelete = await canDeleteYear(yearId);
    setDeleteYearData({ id: yearId, year: year.year, canDelete });
    setShowDeleteYear(true);
  };

  const handleRemoveSemesterClick = async (semesterId: string) => {
    let semester: CourseSemester | undefined;
    selectedCourse?.years?.forEach(y => {
      const found = y.semesters?.find(s => s.id === semesterId);
      if (found) semester = found;
    });
    
    if (!semester) return;
    
    const canDelete = await canDeleteSemester(semesterId);
    setDeleteSemesterData({ id: semesterId, semester: semester.semester, canDelete });
    setShowDeleteSemester(true);
  };

  const handleRemoveDisciplineClick = async (disciplineId: string, semesterId: string, turno: string) => {
    let discipline: Discipline | undefined;
    selectedCourse?.years?.forEach(y => {
      y.semesters?.forEach(s => {
        const found = s.disciplines?.find(d => d.id === disciplineId && d.turno === turno);
        if (found) discipline = found;
      });
    });
    
    if (!discipline) return;
    
    const canDelete = await canDeleteDiscipline(disciplineId);
    setDeleteDisciplineData({ 
      id: `${disciplineId}_${semesterId}_${turno}`, 
      name: discipline.name, 
      canDelete 
    });
    setShowDeleteDiscipline(true);
  };

  const handleConfirmDeleteYear = async () => {
    if (!deleteYearData) return;
    
    if (deleteYearData.canDelete) {
      await removeYear(deleteYearData.id);
    } else {
      await toggleYearStatus(deleteYearData.id, false);
      toast({
        title: "Ano desativado",
        description: "O ano foi desativado pois possui semestres cadastrados"
      });
    }
    
    setShowDeleteYear(false);
    setDeleteYearData(null);
    await fetchCourses();
  };

  const handleConfirmDeleteSemester = async () => {
    if (!deleteSemesterData) return;
    
    if (deleteSemesterData.canDelete) {
      await removeSemester(deleteSemesterData.id);
    } else {
      await toggleSemesterStatus(deleteSemesterData.id, false);
      toast({
        title: "Semestre desativado",
        description: "O semestre foi desativado pois possui disciplinas cadastradas"
      });
    }
    
    setShowDeleteSemester(false);
    setDeleteSemesterData(null);
    await fetchCourses();
  };

  const handleConfirmDeleteDiscipline = async () => {
    if (!deleteDisciplineData) return;
    
    const parts = deleteDisciplineData.id.split('_');
    const disciplineId = parts[0];
    const semesterId = parts[1];
    const turno = parts[2];
    
    if (deleteDisciplineData.canDelete) {
      // Deletar apenas o vínculo course_disciplines específico deste turno
      const { error } = await supabase
        .from('course_disciplines')
        .delete()
        .eq('discipline_id', disciplineId)
        .eq('course_semester_id', semesterId)
        .eq('turno', turno);
      
      if (error) {
        toast({
          variant: "destructive",
          title: "Erro ao remover disciplina",
          description: error.message
        });
      } else {
        // Verificar se ainda existem vínculos desta disciplina em outros turnos
        const { data: remainingLinks } = await supabase
          .from('course_disciplines')
          .select('id')
          .eq('discipline_id', disciplineId);
        
        // Se não houver mais vínculos, deletar a disciplina também
        if (!remainingLinks || remainingLinks.length === 0) {
          await supabase
            .from('disciplines')
            .delete()
            .eq('id', disciplineId);
        }
        
        toast({
          title: "Disciplina removida com sucesso",
          description: `Disciplina removida do turno ${turno}`
        });
      }
    } else {
      await handleToggleDisciplineStatus(disciplineId, false);
      toast({
        title: "Disciplina desativada",
        description: "A disciplina foi desativada pois possui docentes cadastrados"
      });
    }
    
    setShowDeleteDiscipline(false);
    setDeleteDisciplineData(null);
    await fetchCourses();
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
    
    // Buscar o semestre para ver quantos turnos tem
    const semester = selectedCourse?.years
      ?.flatMap(y => y.semesters || [])
      .find(s => s.id === semesterId);
    
    const allTurnos = semester?.turno || [];
    
    // Se tem turno específico e há múltiplos turnos, perguntar
    if (turno && allTurnos.length > 1) {
      setConfirmDisciplineData({
        semesterId,
        turno,
        allTurnos
      });
      setShowConfirmAddDiscipline(true); // Abrir dialog de confirmação
    } else {
      // Abre direto se não há turno ou só tem um turno
      setShowAddDiscipline(true);
    }
  };

  const handleAddYearSubmit = async (year: number) => {
    if (!selectedCourse) return;
    await addYear(selectedCourse.id, year);
  };

  const handleAddSemesterSubmit = async (semester: number, turnos: string[], copyFromPrevious: boolean, previousSemesterId?: string) => {
    await addSemester(addSemesterYearId, semester, turnos, copyFromPrevious, previousSemesterId);
  };

  const handleAddDisciplineSubmit = async (
    disciplineData: { name: string; description?: string },
    targetTurnos?: string[]
  ) => {
    if (!selectedCourse) return;
    
    // Buscar o semestre para obter os turnos
    const semester = selectedCourse?.years
      ?.flatMap(y => y.semesters || [])
      .find(s => s.id === addDisciplineSemesterId);
    
    const turnosToAdd = targetTurnos || semester?.turno || [];
    
    // 1. Criar disciplina
    const { data: newDiscipline, error: disciplineError } = await supabase
      .from('disciplines')
      .insert({
        name: disciplineData.name,
        description: disciplineData.description,
        group_id: selectedCourse.group_id,
        active: true
      })
      .select()
      .single();
    
    if (disciplineError) throw disciplineError;
    
    // 2. Inserir um registro em course_disciplines para cada turno
    const courseDisciplines = turnosToAdd.map(turno => ({
      course_semester_id: addDisciplineSemesterId,
      discipline_id: newDiscipline.id,
      turno: turno
    }));
    
    const { error: linkError } = await supabase
      .from('course_disciplines')
      .insert(courseDisciplines);
    
    if (linkError) throw linkError;
    
    // Atualizar lista de cursos
    await fetchCourses();
  };

  const handleToggleYearStatus = async (id: string, active: boolean) => {
    const year = selectedCourse?.years?.find(y => y.id === id);
    if (!year) return;
    
    setStatusDialogData({
      type: 'year',
      id,
      name: `Ano ${year.year}`,
      currentStatus: year.active
    });
    setShowStatusDialog(true);
  };

  const handleToggleSemesterStatus = async (id: string, active: boolean) => {
    let semester: CourseSemester | undefined;
    selectedCourse?.years?.forEach(y => {
      const found = y.semesters?.find(s => s.id === id);
      if (found) semester = found;
    });
    
    if (!semester) return;
    
    setStatusDialogData({
      type: 'semester',
      id,
      name: `${semester.semester}º Semestre`,
      currentStatus: semester.active
    });
    setShowStatusDialog(true);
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

  // Handlers para edição via painel lateral
  const handleEditYear = (year: CourseYear) => {
    setEditType('year');
    setEditingNode(year);
  };

  const handleEditSemester = (semester: CourseSemester) => {
    setEditType('semester');
    setEditingNode(semester);
  };

  const handleEditDiscipline = (discipline: Discipline, semesterId: string) => {
    setEditType('discipline');
    setEditingNode({ discipline, semesterId });
  };

  const handleSaveEdit = async (data: any) => {
    try {
      if (editType === 'year') {
        await supabase.from('course_years')
          .update({ year: data.year, active: data.active })
          .eq('id', data.id);
      } else if (editType === 'semester') {
        await supabase.from('course_semesters')
          .update({ turno: data.turno, active: data.active })
          .eq('id', data.id);
      } else if (editType === 'discipline') {
        await supabase.from('disciplines')
          .update({ 
            name: data.name, 
            description: data.description,
            active: data.active 
          })
          .eq('id', data.discipline.id);
      } else if (editType === 'teacher') {
        await supabase.from('user_disciplines')
          .update({ 
            role: data.role,
            active: data.active 
          })
          .eq('id', data.teacher.id);
      }
      
      toast({
        title: "Atualizado com sucesso"
      });
      
      await fetchCourses();
      setEditingNode(null);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao atualizar",
        description: error instanceof Error ? error.message : "Erro desconhecido"
      });
    }
  };

  // Handler para adicionar docente
  const handleAddTeacherClick = (disciplineId: string) => {
    if (!disciplineId) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "ID da disciplina inválido"
      });
      return;
    }
    console.log('✅ Abrindo dialog de adicionar docente para disciplina:', disciplineId);
    setAddTeacherDisciplineId(disciplineId);
    setShowAddTeacher(true);
  };

  const handleAddTeacherSubmit = async (teacherId: string, role: string) => {
    const { error } = await supabase
      .from('user_disciplines')
      .insert({
        user_id: teacherId,
        discipline_id: addTeacherDisciplineId,
        role: role,
        group_id: selectedCourse?.group_id || null,
        active: true
      });
    
    if (error) throw error;
    
    toast({
      title: "Docente adicionado com sucesso"
    });
    
    // Atualizar lista de cursos
    await fetchCourses();
  };

  // Função para verificar se docente pode ser excluído
  const canDeleteTeacher = async (userId: string): Promise<boolean> => {
    // Verificar se tem PEAs
    const { data: peas } = await supabase
      .from('peas')
      .select('id')
      .eq('teacher_id', userId);
    
    if (peas && peas.length > 0) return false;
    
    // Verificar se tem RAIs
    const { data: rais } = await supabase
      .from('rais')
      .select('id')
      .eq('created_by', userId);
    
    if (rais && rais.length > 0) return false;
    
    return true;
  };

  // Handler para remover docente
  const handleRemoveTeacherClick = async (teacherId: string, disciplineId: string) => {
    try {
      // Buscar dados do docente
      const { data: teacherData } = await supabase
        .from('user_disciplines')
        .select(`
          id,
          role,
          user_id,
          user:users(id, name)
        `)
        .eq('id', teacherId)
        .single();
      
      if (!teacherData || !teacherData.user) return;
      
      // Verificar se pode deletar
      const canDelete = await canDeleteTeacher(teacherData.user_id);
      
      // Abrir dialog
      setDeleteTeacherData({
        id: teacherId,
        name: teacherData.user.name,
        role: teacherData.role,
        disciplineId,
        canDelete
      });
      setShowDeleteTeacher(true);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao verificar docente",
        description: error instanceof Error ? error.message : "Erro desconhecido"
      });
    }
  };

  // Handler para confirmar exclusão/desativação de docente
  const handleConfirmDeleteTeacher = async () => {
    if (!deleteTeacherData) return;
    
    try {
      if (deleteTeacherData.canDelete) {
        // Excluir
        const { error } = await supabase
          .from('user_disciplines')
          .delete()
          .eq('id', deleteTeacherData.id);
        
        if (error) throw error;
        
        toast({
          title: "Docente removido",
          description: `${deleteTeacherData.name} foi removido da disciplina.`
        });
      } else {
        // Desativar
        const { error } = await supabase
          .from('user_disciplines')
          .update({ active: false })
          .eq('id', deleteTeacherData.id);
        
        if (error) throw error;
        
        toast({
          title: "Docente desativado",
          description: `${deleteTeacherData.name} foi desativado pois possui dados vinculados.`
        });
      }
      
      await fetchCourses();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: error instanceof Error ? error.message : "Erro ao processar ação"
      });
    } finally {
      setShowDeleteTeacher(false);
      setDeleteTeacherData(null);
    }
  };

  // Handler para toggle status de docente
  const handleToggleTeacherStatus = async (teacherId: string, disciplineId: string, active: boolean) => {
    try {
      // Buscar dados do docente
      const { data: teacherData } = await supabase
        .from('user_disciplines')
        .select(`
          id,
          role,
          active,
          user:users(name)
        `)
        .eq('id', teacherId)
        .single();
      
      if (!teacherData) return;
      
      setStatusDialogData({
        type: 'teacher',
        id: teacherId,
        disciplineId,
        name: `${teacherData.user.name} (${teacherData.role === 'titular' ? 'Titular' : 'Substituto'})`,
        currentStatus: teacherData.active
      });
      setShowStatusDialog(true);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao verificar docente",
        description: error instanceof Error ? error.message : "Erro desconhecido"
      });
    }
  };

  // Handler para editar docente
  const handleEditTeacher = (teacher: any, disciplineId: string) => {
    setEditType('teacher');
    setEditingNode({ teacher, disciplineId });
  };

  // Handler para confirmar adição de disciplina em todos os turnos ou só um
  const handleConfirmAddDiscipline = (addToAllTurnos: boolean) => {
    if (!confirmDisciplineData) return;
    
    // Salvar dados pendentes e abrir o dialog de adicionar disciplina
    setShowAddDiscipline(true);
    setShowConfirmAddDiscipline(false);
  };

  // Handler para deletar turno
  const handleDeleteTurnoClick = async (semesterId: string, turno: string) => {
    const semester = selectedCourse?.years
      ?.flatMap(y => y.semesters || [])
      .find(s => s.id === semesterId);
    
    const hasDisciplines = (semester?.disciplines?.length || 0) > 0;
    
    setDeleteTurnoData({
      semesterId,
      turno,
      hasDisciplines
    });
    setShowDeleteTurno(true);
  };

  const handleDeleteTurno = async () => {
    if (!deleteTurnoData || deleteTurnoData.hasDisciplines) return;
    
    const semester = selectedCourse?.years
      ?.flatMap(y => y.semesters || [])
      .find(s => s.id === deleteTurnoData.semesterId);
    
    if (!semester) return;
    
    // Remove o turno do array
    const newTurnos = semester.turno?.filter(t => t !== deleteTurnoData.turno) || [];
    
    const { error } = await supabase
      .from('course_semesters')
      .update({ turno: newTurnos })
      .eq('id', deleteTurnoData.semesterId);
    
    if (error) {
      toast({
        variant: "destructive",
        title: "Erro ao excluir turno",
        description: error.message
      });
      return;
    }
    
    toast({
      title: "Turno excluído",
      description: "Turno removido com sucesso"
    });
    
    await fetchCourses();
    setShowDeleteTurno(false);
    setDeleteTurnoData(null);
  };

  // Handler para confirmar mudança de status
  const handleConfirmStatusChange = async () => {
    if (!statusDialogData) return;
    
    try {
      const newStatus = !statusDialogData.currentStatus;
      
      switch (statusDialogData.type) {
        case 'year':
          const { error: yearError } = await supabase
            .from('course_years')
            .update({ active: newStatus })
            .eq('id', statusDialogData.id);
          if (yearError) throw yearError;
          break;
          
        case 'semester':
          const { error: semesterError } = await supabase
            .from('course_semesters')
            .update({ active: newStatus })
            .eq('id', statusDialogData.id);
          if (semesterError) throw semesterError;
          break;
          
        case 'discipline':
          const { error: disciplineError } = await supabase
            .from('disciplines')
            .update({ active: newStatus })
            .eq('id', statusDialogData.id);
          if (disciplineError) throw disciplineError;
          break;
          
        case 'teacher':
          const { error: teacherError } = await supabase
            .from('user_disciplines')
            .update({ active: newStatus })
            .eq('id', statusDialogData.id);
          if (teacherError) throw teacherError;
          break;
      }
      
      toast({
        title: newStatus ? "Ativado com sucesso" : "Desativado com sucesso",
        description: `${statusDialogData.name} foi ${newStatus ? 'ativado' : 'desativado'}.`
      });
      
      await fetchCourses();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao atualizar status",
        description: error instanceof Error ? error.message : "Erro desconhecido"
      });
    } finally {
      setShowStatusDialog(false);
      setStatusDialogData(null);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-4 sm:space-y-6">
        <CoursesHeader onAddClick={handleAddCourse} />

        <div className="space-y-4">
          {/* Coluna Esquerda: Lista de Cursos */}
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
            {filteredCourses.length === 0 && !loading ? (
              <div className="flex flex-col items-center gap-4 py-12">
                <div className="rounded-full bg-muted p-3">
                  <BookOpen className="h-8 w-8 text-muted-foreground" />
                </div>
                <div className="text-center">
                  <h3 className="text-lg font-semibold">Nenhum curso cadastrado</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Comece criando seu primeiro curso usando o botão "Adicionar Curso"
                  </p>
                </div>
              </div>
            ) : (
              <CoursesTable
                courses={filteredCourses}
                loading={loading}
                selectedCourseId={selectedCourse?.id}
                onSelectCourse={handleSelectCourse}
                onEdit={handleEditCourse}
                onDelete={handleDeleteCourse}
                onToggleStatus={handleToggleStatus}
              />
            )}
          </Card>
          
          {/* Coluna Direita: TreeView Permanente */}
          <Card>
            <CardHeader>
              <CardTitle>
                {selectedCourse 
                  ? `Estrutura: ${selectedCourse.name}`
                  : 'Estrutura do Curso'
                }
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedCourse ? (
                <ImprovedTreeView
                  course={selectedCourse}
                  onDeleteTurno={handleDeleteTurnoClick}
                  onEditYear={handleEditYear}
                  onEditSemester={handleEditSemester}
                  onEditDiscipline={handleEditDiscipline}
                  onAddYear={handleAddYearClick}
                  onAddSemester={handleAddSemesterClick}
                  onAddDiscipline={handleAddDisciplineClick}
                  onAddTeacher={handleAddTeacherClick}
                  onToggleYearStatus={handleToggleYearStatus}
                  onToggleSemesterStatus={handleToggleSemesterStatus}
                  onToggleDisciplineStatus={handleToggleDisciplineStatus}
                  onRemoveYear={handleRemoveYearClick}
                  onRemoveSemester={handleRemoveSemesterClick}
                  onRemoveDiscipline={handleRemoveDisciplineClick}
                  onToggleTeacherStatus={handleToggleTeacherStatus}
                  onRemoveTeacher={handleRemoveTeacherClick}
                  onEditTeacher={handleEditTeacher}
                />
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <FolderTree className="h-12 w-12 mb-4 opacity-20" />
                  <p>Selecione um curso para ver sua estrutura</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <CourseForm
          open={showCourseForm}
          onClose={() => setShowCourseForm(false)}
          onSave={handleSaveCourse}
          course={selectedCourse}
          groups={groups}
        />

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

        <ConfirmAddDisciplineDialog
          isOpen={showConfirmAddDiscipline}
          onClose={() => setShowConfirmAddDiscipline(false)}
          onConfirm={handleConfirmAddDiscipline}
          turno={confirmDisciplineData?.turno || ''}
          allTurnos={confirmDisciplineData?.allTurnos || []}
        />

        <DeleteTurnoDialog
          isOpen={showDeleteTurno}
          onClose={() => setShowDeleteTurno(false)}
          onConfirm={handleDeleteTurno}
          turno={deleteTurnoData?.turno || ''}
          hasDisciplines={deleteTurnoData?.hasDisciplines || false}
        />

        <QuickAddTeacher
          isOpen={showAddTeacher}
          onClose={() => setShowAddTeacher(false)}
          onAdd={handleAddTeacherSubmit}
          disciplineId={addTeacherDisciplineId}
          groupId={selectedCourse?.group_id || null}
        />

        <EditSidePanel
          isOpen={!!editingNode}
          onClose={() => setEditingNode(null)}
          editType={editType}
          editData={editingNode}
          onSave={handleSaveEdit}
        />

        <DeleteCourseDialog
          open={showDeleteDialog}
          onOpenChange={setShowDeleteDialog}
          onDelete={handleConfirmDelete}
          course={selectedCourse}
        />

        <DeleteYearDialog
          open={showDeleteYear}
          onOpenChange={setShowDeleteYear}
          onDelete={handleConfirmDeleteYear}
          yearData={deleteYearData}
        />

        <DeleteSemesterDialog
          open={showDeleteSemester}
          onOpenChange={setShowDeleteSemester}
          onDelete={handleConfirmDeleteSemester}
          semesterData={deleteSemesterData}
        />

        <DeleteDisciplineDialog
          open={showDeleteDiscipline}
          onOpenChange={setShowDeleteDiscipline}
          onDelete={handleConfirmDeleteDiscipline}
          disciplineData={deleteDisciplineData}
        />

        <DeleteTeacherDialog
          open={showDeleteTeacher}
          onOpenChange={setShowDeleteTeacher}
          onDelete={handleConfirmDeleteTeacher}
          teacherData={deleteTeacherData}
        />

        <ConfirmStatusDialog
          open={showStatusDialog}
          onOpenChange={setShowStatusDialog}
          onConfirm={handleConfirmStatusChange}
          type={statusDialogData?.type || 'year'}
          name={statusDialogData?.name || ''}
          currentStatus={statusDialogData?.currentStatus || false}
        />
      </div>
    </MainLayout>
  );
};

export default Courses;
