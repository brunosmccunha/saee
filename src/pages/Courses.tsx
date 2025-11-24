import React, { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import CoursesHeader from '@/components/courses/CoursesHeader';
import CoursesTable from '@/components/courses/CoursesTable';
import CoursesFilters from '@/components/courses/CoursesFilters';
import CourseForm from '@/components/courses/CourseForm';
import DeleteCourseDialog from '@/components/courses/DeleteCourseDialog';
import { CoursesPagination } from '@/components/courses/CoursesPagination';
import { CourseHierarchyDialog } from '@/components/courses/CourseHierarchyDialog';
import { useCoursesOptimized } from '@/hooks/useCoursesOptimized';
import { useCourses, Course } from '@/hooks/useCourses';
import { usePermissionGroups } from '@/hooks/usePermissionGroups';
import { useUserGroup } from '@/context/UserGroupContext';
import MainLayout from '@/components/layout/MainLayout';
import { useCourseDisciplines } from '@/hooks/useCourseDisciplines';
import { TreeNode } from '@/components/courses/hierarchy/TreeNode';
import { CourseStatsCards } from '@/components/courses/hierarchy/CourseStatsCards';
import { QuickAddPeriod } from '@/components/courses/hierarchy/QuickAddPeriod';
import { QuickAddDiscipline } from '@/components/courses/hierarchy/QuickAddDiscipline';
import { QuickAddTeacher } from '@/components/courses/hierarchy/QuickAddTeacher';
import { DeletePeriodDialog } from '@/components/courses/DeletePeriodDialog';
import DeleteDisciplineDialog from '@/components/courses/DeleteDisciplineDialog';
import { TeacherBondsDialog, TeacherBondsData } from '@/components/courses/TeacherBondsDialog';
import { fetchTeacherBonds } from '@/hooks/useTeacherBonds';
import { ConfirmAddTeacherToMultipleTurnos } from '@/components/courses/hierarchy/ConfirmAddTeacherToMultipleTurnos';
import { MassTeacherAssignmentDialog } from '@/components/courses/MassTeacherAssignmentDialog';
import { DistributeTeachersByCourseDialog } from '@/components/courses/DistributeTeachersByCourseDialog';
import { BulkAddDisciplinesToCourseDialog } from '@/components/courses/BulkAddDisciplinesToCourseDialog';
import { useUsers } from '@/hooks/useUsers';
import { HierarchyNode, CourseStats } from '@/types/hierarchy';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { UserPlus, Users, ListPlus } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useUnifiedPermissions } from '@/hooks/useUnifiedPermissions';

const Courses: React.FC = () => {
  // Estado para controlar quando carregar dados completos
  const [needsFullData, setNeedsFullData] = useState(false);
  
  // Sempre carregar dados leves para listagem rápida
  const { 
    courses: coursesLight, 
    loading: loadingLight 
  } = useCoursesOptimized();
  
  // Hook completo APENAS quando necessário (hierarquia/edição)
  const { 
    courses: coursesComplete, 
    loading: loadingComplete, 
    createCourse, 
    updateCourse, 
    toggleCourseStatus,
    deleteCourse,
    addPeriod,
    removePeriod,
    togglePeriodStatus,
  } = useCourses({ enabled: needsFullData });
  
  // Usar dados completos se necessários e disponíveis, senão usar light
  const courses = needsFullData && coursesComplete.length > 0 ? coursesComplete : coursesLight;
  const loading = needsFullData ? loadingComplete : loadingLight;
  
  const { groups } = usePermissionGroups();
  const { userGroupId, isGlobalAdmin } = useUserGroup();
  const { toast } = useToast();
  const { users } = useUsers();
  const { user } = useAuth();
  const { isSystemAdmin, isAdministracaoGeral } = useUnifiedPermissions();

  // ✅ Função para verificar se usuário pode editar curso específico
  const canEditCourse = (course: Course | null): boolean => {
    if (!course || !user) return false;
    
    // Admin e Admin Geral podem editar tudo
    if (isSystemAdmin || isAdministracaoGeral) return true;
    
    // Coordenador pode editar apenas seu curso
    return user.id === course.coordenador_id;
  };
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [nivelFilter, setNivelFilter] = useState('all');
  const [formacaoFilter, setFormacaoFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Estados de paginação e ordenação
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [sortBy, setSortBy] = useState<'name' | 'nivel' | 'formacao' | 'group'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Estados para visualização hierárquica
  const [showHierarchy, setShowHierarchy] = useState(false);
  const [hierarchyData, setHierarchyData] = useState<any>(null);
  const [courseStats, setCourseStats] = useState<CourseStats | null>(null);
  const [hierarchyLoading, setHierarchyLoading] = useState(false);

  // Estados para adicionar elementos
  const [showAddPeriod, setShowAddPeriod] = useState(false);
  const [showAddDiscipline, setShowAddDiscipline] = useState(false);
  const [showAddTeacher, setShowAddTeacher] = useState(false);
  const [selectedPeriodId, setSelectedPeriodId] = useState<string | null>(null);
  const [selectedTurno, setSelectedTurno] = useState<string | null>(null);
  const [selectedDisciplineId, setSelectedDisciplineId] = useState<string | null>(null);

  // Estados para deletar
  const [showDeletePeriod, setShowDeletePeriod] = useState(false);
  const [showDeleteDiscipline, setShowDeleteDiscipline] = useState(false);
  const [showDeleteTeacher, setShowDeleteTeacher] = useState(false);
  const [periodToDelete, setPeriodToDelete] = useState<any>(null);
  const [disciplineToDelete, setDisciplineToDelete] = useState<any>(null);
  const [teacherToDelete, setTeacherToDelete] = useState<any>(null);
  const [teacherBondsData, setTeacherBondsData] = useState<TeacherBondsData | null>(null);
  const [originBondId, setOriginBondId] = useState<string | null>(null);
  const [showMassAssignment, setShowMassAssignment] = useState(false);
  const [showDistributeTeachers, setShowDistributeTeachers] = useState(false);
  const [showBulkAddDisciplines, setShowBulkAddDisciplines] = useState(false);

  // Estados para confirmação de múltiplos turnos
  const [showConfirmMultipleTurnos, setShowConfirmMultipleTurnos] = useState(false);
  const [pendingTeacher, setPendingTeacher] = useState<{ teacherId: string; role: string; disciplineId: string } | null>(null);
  const [availableTurnos, setAvailableTurnos] = useState<string[]>([]);

  const { getFullCourseHierarchy, calculateStatsFromHierarchy, toggleDisciplineInPeriod } = useCourseDisciplines();

  const filteredAndSortedCourses = useMemo(() => {
    let filtered = courses.filter(course => {
      const matchesGroup = isGlobalAdmin || !userGroupId || course.group_id === userGroupId || course.group_id === null;
      const matchesSearch = course.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesNivel = nivelFilter === 'all' || course.nivel === nivelFilter;
      const matchesFormacao = formacaoFilter === 'all' || course.formacao === formacaoFilter;
      const matchesStatus = statusFilter === 'all' || 
        (statusFilter === 'active' && course.active) || 
        (statusFilter === 'inactive' && !course.active);
      
      return matchesGroup && matchesSearch && matchesNivel && matchesFormacao && matchesStatus;
    });

    // Ordenação
    filtered.sort((a, b) => {
      let compareValue = 0;
      
      if (sortBy === 'name') {
        compareValue = a.name.localeCompare(b.name);
      } else if (sortBy === 'nivel') {
        compareValue = (a.nivel || '').localeCompare(b.nivel || '');
      } else if (sortBy === 'formacao') {
        compareValue = (a.formacao || '').localeCompare(b.formacao || '');
      } else if (sortBy === 'group') {
        compareValue = (a.group?.name || '').localeCompare(b.group?.name || '');
      }
      
      return sortOrder === 'asc' ? compareValue : -compareValue;
    });

    return filtered;
  }, [courses, isGlobalAdmin, userGroupId, searchTerm, nivelFilter, formacaoFilter, statusFilter, sortBy, sortOrder]);

  const paginatedCourses = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredAndSortedCourses.slice(startIndex, endIndex);
  }, [filteredAndSortedCourses, currentPage, pageSize]);

  const totalPages = Math.ceil(filteredAndSortedCourses.length / pageSize);

  const handleAddCourse = () => {
    setSelectedCourse(null);
    setShowCourseForm(true);
  };

  const loadCourseHierarchy = async (courseId: string) => {
    console.log('🔍 [Courses] Carregando hierarquia:', { 
      courseId, 
      isGlobalAdmin 
    });
    
    setNeedsFullData(true);
    setHierarchyLoading(true);
    
    try {
      const hierarchy = await getFullCourseHierarchy(courseId);
      
      if (!hierarchy) {
        throw new Error('Hierarquia retornou null');
      }
      
      console.log('✅ [Courses] Hierarquia carregada:', {
        courseId,
        periodsCount: hierarchy.periods?.length || 0,
        disciplinesCount: hierarchy.periods?.flatMap(p => p.disciplines || []).length || 0
      });
      
      const stats = calculateStatsFromHierarchy(hierarchy);
      setHierarchyData(hierarchy);
      setCourseStats(stats);
      setShowHierarchy(true);
    } catch (error) {
      console.error('❌ [Courses] Erro ao carregar hierarquia:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar estrutura do curso",
        description: "Não foi possível carregar a estrutura do curso.",
      });
    } finally {
      setHierarchyLoading(false);
    }
  };

  const handleSelectCourse = (course: Course) => {
    setSelectedCourse(course);
    setShowHierarchy(true);
    loadCourseHierarchy(course.id);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const handleSort = (column: 'name' | 'nivel' | 'formacao' | 'group') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const handleEditCourse = (course: Course) => {
    setNeedsFullData(true); // Ativa carregamento completo para edição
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
      setShowHierarchy(false);
    }
  };

  const buildHierarchyNodes = (hierarchy: any, canEdit: boolean): HierarchyNode[] => {
    // 1. Validar entrada
    if (!hierarchy || !hierarchy.periods) {
      console.warn('[Courses] Hierarquia inválida:', hierarchy);
      return [];
    }

    return hierarchy.periods.map((period: any) => {
        // 2. Validação de período
        if (!period) {
          console.warn('[Courses] Período inválido ignorado');
          return null;
        }

        const courseTurnos = selectedCourse?.turnos || [];
        
        // 3. Garantir que disciplines é um array
        const disciplinesArray = Array.isArray(period.disciplines) 
          ? period.disciplines 
          : [];
        
        const uniqueDisciplines = new Map();
        
        disciplinesArray.forEach((cd: any) => {
          // 4. Validação robusta de cada disciplina
          if (!cd?.discipline?.id) {
            console.warn('[Courses] Disciplina sem ID ignorada:', cd);
            return;
          }
        
          // Filtrar disciplinas inativas no período
          if (cd.active !== false && !uniqueDisciplines.has(cd.discipline.id)) {
            uniqueDisciplines.set(cd.discipline.id, {
              ...cd.discipline,
              courseDisciplineId: cd.id,
              courseDisciplineActive: cd.active,
              teachers: cd.discipline.teachers || []
            });
          }
        });
      
      // Criar nós de disciplina com turnos como filhos
      const disciplineNodes = Array.from(uniqueDisciplines.values()).map((discipline: any) => {
        // Agrupar docentes por turno
        const teachersByShift: Record<string, any[]> = {};
        
        // Inicializar todos os turnos do curso
        courseTurnos.forEach((turno: string) => {
          teachersByShift[turno] = [];
        });
        
        // Distribuir docentes pelos turnos
        discipline.teachers?.forEach((teacher: any) => {
          // Validar se teacher e teacher.user existem
          if (!teacher || !teacher.user || !teacher.user.id) {
            console.warn('[Courses] Docente sem dados de usuário ignorado:', teacher);
            return;
          }
          
          const turno = teacher.turno || courseTurnos[0] || 'Todos';
          if (!teachersByShift[turno]) {
            teachersByShift[turno] = [];
          }
          teachersByShift[turno].push(teacher);
        });
        
        // Garantir que todos os turnos do curso existam (mesmo vazios)
        courseTurnos.forEach(turno => {
          if (!teachersByShift[turno]) {
            teachersByShift[turno] = [];
          }
        });
        
        // Criar nós de turno com docentes
        const shiftNodes = Object.entries(teachersByShift).map(([shift, teachers]) => ({
          id: `${discipline.id}-${shift}`,
          type: 'shift' as const,
          label: shift,
          active: true,
          metadata: {
            shift,
            count: teachers.length
          },
          children: teachers
            .filter((t: any) => t?.user?.id)
            .map((t: any) => ({
              id: t.id,
              type: 'teacher' as const,
              label: t.user.name || 'Nome não disponível',
              active: t.active,
              metadata: {
                role: t.role,
                email: t.user.email || '',
                turno: t.turno
              },
            actions: canEdit ? [
              {
                type: 'delete',
                label: 'Remover',
                onClick: async () => {
                  setTeacherToDelete(t);
                  
                  // Buscar vínculos antes de mostrar dialog
                  const bondsData = await fetchTeacherBonds(t.id);
                  setTeacherBondsData(bondsData);
                  
                  // Identificar o vínculo desta disciplina + turno
                  const currentBond = bondsData.bonds.find(
                    b => b.userDisciplineId === t.id
                  );
                  setOriginBondId(currentBond?.userDisciplineId || null);
                  
                  setShowDeleteTeacher(true);
                }
              }
            ] : []
          })),
          actions: canEdit ? [
            {
              type: 'add',
              label: 'Adicionar docente',
              onClick: () => {
                setSelectedDisciplineId(discipline.id);
                setSelectedTurno(shift);
                setShowAddTeacher(true);
              }
            }
          ] : []
        }));
        
        return {
          id: discipline.id,
          type: 'discipline' as const,
          label: discipline.name,
          active: discipline.active,
          metadata: {
            count: discipline.teachers?.length || 0
          },
          children: shiftNodes,
          actions: canEdit ? [
            {
              type: 'toggle',
              label: discipline.courseDisciplineActive ? 'Desativar' : 'Ativar',
              onClick: async () => {
                const success = await toggleDisciplineInPeriod(
                  discipline.courseDisciplineId,
                  !discipline.courseDisciplineActive
                );
                if (success && selectedCourse) {
                  await loadCourseHierarchy(selectedCourse.id);
                }
              }
            },
            {
              type: 'delete',
              label: 'Remover disciplina',
              onClick: () => {
                setDisciplineToDelete({ 
                  discipline, 
                  periodId: period.id,
                  courseDisciplineId: discipline.courseDisciplineId 
                });
                setShowDeleteDiscipline(true);
              }
            }
          ] : []
        };
      });
      
      return {
        id: period.id,
        type: 'period' as const,
        label: `${period.period_number}º ${period.period_type === 'year' ? 'Ano' : 'Período'}`,
        active: period.active,
        metadata: {
          count: uniqueDisciplines.size
        },
        children: disciplineNodes,
        actions: canEdit ? [
          {
            type: 'add',
            label: 'Adicionar disciplina',
            onClick: () => {
              setSelectedPeriodId(period.id);
              setShowAddDiscipline(true);
            }
          },
          {
            type: 'toggle',
            label: period.active ? 'Desativar' : 'Ativar',
            onClick: async () => {
              await togglePeriodStatus(period.id, !period.active);
              if (selectedCourse) {
                await loadCourseHierarchy(selectedCourse.id);
              }
            }
          },
          {
            type: 'delete',
            label: 'Remover período',
            onClick: () => {
              setPeriodToDelete(period);
              setShowDeletePeriod(true);
            }
          }
        ] : []
      };
    });
  };

  const handleAddPeriod = async (periodNumber: number) => {
    if (!selectedCourse) return;
    
    // Apenas Técnico Integrado usa anos (year), todos os outros usam períodos (period)
    const periodType = selectedCourse.nivel === 'Técnico' && 
                       selectedCourse.formacao === 'Técnico Integrado'
                       ? 'year' 
                       : 'period';
    
    await addPeriod(selectedCourse.id, periodNumber, periodType);
    await loadCourseHierarchy(selectedCourse.id);
    setShowAddPeriod(false);
  };

  const handleAddDiscipline = async (disciplineData: { name: string; description?: string }) => {
    if (!selectedPeriodId) return;
    
    try {
      // 1. Criar a disciplina no banco
      const { data: newDiscipline, error } = await supabase
        .from('disciplines')
        .insert({
          name: disciplineData.name,
          description: disciplineData.description,
          group_id: selectedCourse?.group_id
        })
        .select()
        .single();
      
      if (error) throw error;
      
      // 2. Vincular ao período (SEM turno)
      const { error: linkError } = await supabase
        .from('course_disciplines')
        .insert({
          course_period_id: selectedPeriodId,
          discipline_id: newDiscipline.id
        });
      
      if (linkError) throw linkError;
      
      toast({
        title: "Disciplina adicionada",
        description: `${disciplineData.name} foi adicionada ao período!`,
      });
      
      // 3. Recarregar hierarquia
      if (selectedCourse) {
        await loadCourseHierarchy(selectedCourse.id);
      }
      
      setShowAddDiscipline(false);
      setSelectedPeriodId(null);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao adicionar disciplina",
        description: error.message,
      });
      throw error;
    }
  };

  const handleAddTeacher = async (teacherId: string, role: string) => {
    if (!selectedDisciplineId || !selectedCourse) return;
    
    const courseTurnos = selectedCourse.turnos || [];
    const currentDisciplineId = selectedDisciplineId;
    const currentTurno = selectedTurno;
    
    // Buscar turnos onde o docente já está cadastrado nesta disciplina
    const { data: existingBonds } = await supabase
      .from('user_disciplines')
      .select('turno')
      .eq('user_id', teacherId)
      .eq('discipline_id', currentDisciplineId)
      .eq('active', true);
    
    const existingTurnos = existingBonds?.map(b => b.turno) || [];
    
    // Filtrar apenas turnos onde o docente NÃO está cadastrado (exceto o atual)
    const available = courseTurnos.filter(t => 
      t !== currentTurno && !existingTurnos.includes(t)
    );
    
    // Salvar no estado
    setAvailableTurnos(available);
    
    // Se há outros turnos disponíveis, perguntar ao usuário
    if (available.length > 0) {
      setPendingTeacher({ teacherId, role, disciplineId: currentDisciplineId });
      setShowConfirmMultipleTurnos(true);
    } else {
      // Se não há outros turnos disponíveis, adicionar apenas no turno atual
      if (!currentTurno) {
        toast({
          variant: "destructive",
          title: "Erro",
          description: "Turno não selecionado. Por favor, tente novamente."
        });
        return;
      }
      
      await addTeacherToTurnos(
        [currentTurno], 
        teacherId, 
        role,
        currentDisciplineId
      );
    }
  };

  const addTeacherToTurnos = async (
    turnos: string[], 
    teacherId: string, 
    role: string,
    disciplineId: string
  ) => {
    try {
      // Inserir um registro para cada turno selecionado
      const inserts = turnos.map(turno => ({
        user_id: teacherId,
        discipline_id: disciplineId,
        role,
        turno,
        group_id: selectedCourse?.group_id
      }));
      
      const { error } = await supabase
        .from('user_disciplines')
        .insert(inserts);
      
      if (error) throw error;
      
      if (selectedCourse) {
        await loadCourseHierarchy(selectedCourse.id);
      }
      
      toast({
        title: "Docente adicionado",
        description: `Docente adicionado em ${turnos.length} turno(s)!`,
      });
      
      setShowAddTeacher(false);
      setSelectedDisciplineId(null);
      setSelectedTurno(null);
      setShowConfirmMultipleTurnos(false);
      setPendingTeacher(null);
    } catch (error: any) {
      const isDuplicateError = error.message?.includes('duplicate key') || 
                              error.message?.includes('unique constraint');
      
      toast({
        variant: "destructive",
        title: "Erro ao adicionar docente",
        description: isDuplicateError 
          ? "Este docente já está vinculado a esta disciplina neste turno."
          : error.message,
      });
    }
  };

  const handleConfirmDeletePeriod = async () => {
    if (!periodToDelete) return;
    
    await removePeriod(periodToDelete.id);
    if (selectedCourse) {
      await loadCourseHierarchy(selectedCourse.id);
    }
    setShowDeletePeriod(false);
    setPeriodToDelete(null);
  };

  const handleConfirmDeleteDiscipline = async () => {
    if (!disciplineToDelete) return;
    
    try {
      // Remover vínculo do curso (agora por discipline.id)
      const { error } = await supabase
        .from('course_disciplines')
        .delete()
        .eq('course_period_id', disciplineToDelete.periodId)
        .eq('discipline_id', disciplineToDelete.discipline?.id || disciplineToDelete.id);
      
      if (error) throw error;
      
      toast({
        title: "Disciplina removida",
        description: "Disciplina removida do curso com sucesso",
      });
      
      if (selectedCourse) {
        await loadCourseHierarchy(selectedCourse.id);
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao remover disciplina",
        description: error.message,
      });
    }
    
    setShowDeleteDiscipline(false);
    setDisciplineToDelete(null);
  };

  const handleConfirmDeleteTeacher = async (action: 'remove' | 'deactivate', bondIds: string[]) => {
    if (!teacherToDelete || bondIds.length === 0) return;
    
    try {
      if (action === 'deactivate') {
        // Desativar vínculos selecionados
        const { error } = await supabase
          .from('user_disciplines')
          .update({ active: false })
          .in('id', bondIds);

        if (error) throw error;

        toast({
          title: "Vínculos desativados",
          description: `${bondIds.length} vínculo(s) desativado(s) com sucesso.`,
        });
      } else {
        // Remover vínculos selecionados
        const { error } = await supabase
          .from('user_disciplines')
          .delete()
          .in('id', bondIds);

        if (error) throw error;

        toast({
          title: "Vínculos removidos",
          description: `${bondIds.length} vínculo(s) removido(s) com sucesso.`,
        });
      }

      if (selectedCourse) {
        await loadCourseHierarchy(selectedCourse.id);
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: error.message,
      });
    }
    
    setShowDeleteTeacher(false);
    setTeacherToDelete(null);
    setTeacherBondsData(null);
  };

  /**
   * Busca o nome de uma disciplina de forma segura
   * Protege contra dados incompletos, loading states e RLS filtering
   * 
   * @returns Nome da disciplina ou string vazia se não encontrada
   */
  const getCurrentDisciplineName = (): string => {
    // 1. Validação de pré-requisitos
    if (!hierarchyData?.periods || !selectedDisciplineId) {
      return '';
    }

    // 2. Durante o loading, retornar vazio (evitar flash de dados incorretos)
    if (hierarchyLoading) {
      return '';
    }

    // 3. Busca defensiva com try-catch
    try {
      const allDisciplines = hierarchyData.periods.flatMap(
        (p: any) => Array.isArray(p.disciplines) ? p.disciplines : []
      );
      
      const found = allDisciplines.find(
        (d: any) => d?.discipline?.id === selectedDisciplineId
      );
      
      return found?.discipline?.name || '';
    } catch (error) {
      console.warn('[Courses] Erro ao buscar nome da disciplina:', error);
      return '';
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6 py-6">
      <div className="space-y-4">
        <CoursesHeader onAddClick={handleAddCourse} />
        
              <div className="flex gap-3 flex-wrap">
                <Button 
                  onClick={() => setShowMassAssignment(true)}
                  variant="outline"
                  size="default"
                  className="border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground font-semibold"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Adicionar Docente em Disciplinas
                </Button>

                <Button 
                  onClick={() => setShowDistributeTeachers(true)}
                  variant="outline"
                  size="default"
                  className="border-2 border-accent text-accent-foreground hover:bg-accent hover:text-accent-foreground font-semibold"
                >
                  <Users className="h-4 w-4 mr-2" />
                  Distribuir Docentes no Curso
                </Button>

                <Button 
                  onClick={() => setShowBulkAddDisciplines(true)}
                  variant="outline"
                  size="default"
                  className="border-2 border-secondary text-secondary-foreground hover:bg-secondary hover:text-secondary-foreground font-semibold"
                >
                  <ListPlus className="h-4 w-4 mr-2" />
                  Adicionar Disciplinas em Curso
                </Button>
              </div>
      </div>
        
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

        <Card className="p-6 space-y-4">
          <CoursesTable
            courses={paginatedCourses}
            selectedCourseId={selectedCourse?.id}
            onSelectCourse={handleSelectCourse}
            onEdit={handleEditCourse}
            onDelete={handleDeleteCourse}
            onToggleStatus={handleToggleStatus}
            loading={loading}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={handleSort}
          />

          <CoursesPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalCount={filteredAndSortedCourses.length}
            pageSize={pageSize}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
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

      <MassTeacherAssignmentDialog
        open={showMassAssignment}
        onOpenChange={setShowMassAssignment}
        groupId={userGroupId}
        isGlobalAdmin={isGlobalAdmin}
        onSuccess={() => {
          if (selectedCourse) {
            loadCourseHierarchy(selectedCourse.id);
          }
        }}
      />

      <DistributeTeachersByCourseDialog
        open={showDistributeTeachers}
        onOpenChange={setShowDistributeTeachers}
        groupId={userGroupId}
        isGlobalAdmin={isGlobalAdmin}
        onSuccess={() => {
          if (selectedCourse) {
            loadCourseHierarchy(selectedCourse.id);
          }
        }}
      />

      <BulkAddDisciplinesToCourseDialog
        open={showBulkAddDisciplines}
        onOpenChange={setShowBulkAddDisciplines}
        groupId={userGroupId}
        isGlobalAdmin={isGlobalAdmin}
        onSuccess={() => {
          if (selectedCourse) {
            loadCourseHierarchy(selectedCourse.id);
          }
        }}
      />

      <CourseHierarchyDialog
        open={showHierarchy && selectedCourse !== null && !hierarchyLoading}
        onClose={() => {
          setShowHierarchy(false);
          setSelectedCourse(null);
        }}
        course={selectedCourse}
        hierarchyData={buildHierarchyNodes(hierarchyData, canEditCourse(selectedCourse))}
        canEdit={canEditCourse(selectedCourse)}
        courseStats={courseStats}
        loading={hierarchyLoading}
        showAddPeriod={showAddPeriod}
        setShowAddPeriod={setShowAddPeriod}
        onAddPeriod={handleAddPeriod}
        periodType={selectedCourse?.nivel === 'Técnico' && selectedCourse?.formacao === 'Técnico Integrado' ? 'year' : 'period'}
        existingPeriods={hierarchyData?.periods?.map((p: any) => p.period_number) || []}
        showAddDiscipline={showAddDiscipline}
        setShowAddDiscipline={setShowAddDiscipline}
        onAddDiscipline={handleAddDiscipline}
        selectedPeriodId={selectedPeriodId}
        setSelectedPeriodId={setSelectedPeriodId}
        showAddTeacher={showAddTeacher}
        setShowAddTeacher={setShowAddTeacher}
        onAddTeacher={handleAddTeacher}
        selectedDisciplineId={selectedDisciplineId}
        setSelectedDisciplineId={setSelectedDisciplineId}
        selectedTurno={selectedTurno}
        setSelectedTurno={setSelectedTurno}
        showDeletePeriod={showDeletePeriod}
        setShowDeletePeriod={setShowDeletePeriod}
        onConfirmDeletePeriod={handleConfirmDeletePeriod}
        periodToDelete={periodToDelete}
        showDeleteDiscipline={showDeleteDiscipline}
        setShowDeleteDiscipline={setShowDeleteDiscipline}
        onConfirmDeleteDiscipline={handleConfirmDeleteDiscipline}
        disciplineToDelete={disciplineToDelete}
        showDeleteTeacher={showDeleteTeacher}
        setShowDeleteTeacher={setShowDeleteTeacher}
        onConfirmDeleteTeacher={handleConfirmDeleteTeacher}
        teacherBondsData={teacherBondsData}
        originBondId={originBondId}
        setOriginBondId={setOriginBondId}
        showConfirmMultipleTurnos={showConfirmMultipleTurnos}
        setShowConfirmMultipleTurnos={setShowConfirmMultipleTurnos}
        onConfirmMultipleTurnos={(selectedTurnos) => {
          if (pendingTeacher) {
            addTeacherToTurnos(
              selectedTurnos, 
              pendingTeacher.teacherId, 
              pendingTeacher.role,
              pendingTeacher.disciplineId
            );
          }
        }}
        pendingTeacherName={users.find(u => u.id === pendingTeacher?.teacherId)?.name || ''}
        currentDisciplineName={getCurrentDisciplineName()}
        availableTurnos={availableTurnos}
        currentTurno={selectedTurno || ''}
      />
    </MainLayout>
  );
};

export default Courses;
