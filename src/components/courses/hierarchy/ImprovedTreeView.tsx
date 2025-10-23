import React, { useState } from 'react';
import { ChevronRight, ChevronDown, Plus, Edit, Trash2, Eye, EyeOff, Calendar, BookOpen, GraduationCap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Course, CourseYear, CourseSemester } from '@/types/courseTypes';
import { Discipline, DisciplineTeacher } from '@/types/courseTypes';

interface ImprovedTreeViewProps {
  course: Course;
  onEditYear?: (year: CourseYear) => void;
  onEditSemester?: (semester: CourseSemester) => void;
  onEditDiscipline?: (discipline: Discipline, semesterId: string) => void;
  onAddYear?: () => void;
  onAddSemester?: (yearId: string) => void;
  onAddDiscipline?: (semesterId: string, turno?: string) => void;
  onAddTeacher?: (disciplineId: string) => void;
  onToggleYearStatus?: (id: string, active: boolean) => void;
  onToggleSemesterStatus?: (id: string, active: boolean) => void;
  onToggleDisciplineStatus?: (id: string, active: boolean) => void;
  onRemoveYear?: (id: string) => void;
  onRemoveSemester?: (id: string) => void;
  onRemoveDiscipline?: (disciplineId: string, semesterId: string, turno: string) => void;
  onToggleTeacherStatus?: (teacherId: string, disciplineId: string, active: boolean) => void;
  onRemoveTeacher?: (teacherId: string, disciplineId: string) => void;
  onEditTeacher?: (teacher: DisciplineTeacher, disciplineId: string) => void;
  onDeleteTurno?: (semesterId: string, turno: string) => void;
}

export const ImprovedTreeView: React.FC<ImprovedTreeViewProps> = ({
  course,
  onEditYear,
  onEditSemester,
  onEditDiscipline,
  onAddYear,
  onAddSemester,
  onAddDiscipline,
  onAddTeacher,
  onToggleYearStatus,
  onToggleSemesterStatus,
  onToggleDisciplineStatus,
  onRemoveYear,
  onRemoveSemester,
  onRemoveDiscipline,
  onToggleTeacherStatus,
  onRemoveTeacher,
  onEditTeacher,
  onDeleteTurno,
}) => {
  const [expandedYears, setExpandedYears] = useState<Set<string>>(new Set());
  const [expandedSemesters, setExpandedSemesters] = useState<Set<string>>(new Set());
  const [expandedTurnos, setExpandedTurnos] = useState<Set<string>>(new Set());

  const toggleYear = (yearId: string) => {
    const newExpanded = new Set(expandedYears);
    if (newExpanded.has(yearId)) {
      newExpanded.delete(yearId);
    } else {
      newExpanded.add(yearId);
    }
    setExpandedYears(newExpanded);
  };

  const toggleSemester = (semesterId: string) => {
    const newExpanded = new Set(expandedSemesters);
    if (newExpanded.has(semesterId)) {
      newExpanded.delete(semesterId);
    } else {
      newExpanded.add(semesterId);
    }
    setExpandedSemesters(newExpanded);
  };

  const toggleTurno = (turnoKey: string) => {
    const newExpanded = new Set(expandedTurnos);
    if (newExpanded.has(turnoKey)) {
      newExpanded.delete(turnoKey);
    } else {
      newExpanded.add(turnoKey);
    }
    setExpandedTurnos(newExpanded);
  };

  const expandAll = () => {
    const allYears = new Set(course.years?.map(y => y.id) || []);
    const allSemesters = new Set(course.years?.flatMap(y => y.semesters?.map(s => s.id) || []) || []);
    const allTurnos = new Set(
      course.years?.flatMap(y => 
        y.semesters?.flatMap(s => 
          s.turno?.map(t => `${s.id}-${t}`) || []
        ) || []
      ) || []
    );
    setExpandedYears(allYears);
    setExpandedSemesters(allSemesters);
    setExpandedTurnos(allTurnos);
  };

  const collapseAll = () => {
    setExpandedYears(new Set());
    setExpandedSemesters(new Set());
    setExpandedTurnos(new Set());
  };

  const getDisciplinesForTurno = (semester: CourseSemester, turno: string) => {
    return semester.disciplines?.filter(d => d.turno === turno) || [];
  };

  const getTurnoLabel = (turno: string) => {
    const labels: Record<string, string> = {
      'Matutino': 'Matutino',
      'Vespertino': 'Vespertino',
      'Noturno': 'Noturno',
      'Integral': 'Integral'
    };
    return labels[turno] || turno;
  };

  return (
    <div className="space-y-3">
      {/* Header com ações globais */}
      <div className="flex items-center justify-between pb-2 border-b">
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={expandAll}>
            Expandir
          </Button>
          <Button variant="outline" size="sm" onClick={collapseAll}>
            Recolher
          </Button>
        </div>
        {onAddYear && (
          <Button size="sm" onClick={onAddYear}>
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Ano
          </Button>
        )}
      </div>

      {/* Árvore de anos */}
      <div className="space-y-2">
        {course.years && course.years.length > 0 ? (
          course.years.map((year) => (
            <div key={year.id} className="space-y-1">
              {/* Nó do Ano */}
              <div className={cn(
                "flex items-center gap-2 p-2 rounded-md hover:bg-accent/50 transition-colors",
                !year.active && "opacity-50"
              )}>
                <button
                  onClick={() => toggleYear(year.id)}
                  className="p-1 hover:bg-accent rounded"
                >
                  {expandedYears.has(year.id) ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </button>
                
                <Calendar className="h-4 w-4 text-primary" />
                
                <span className="font-medium flex-1">
                  Ano {year.year}
                </span>

                <Badge variant={year.active ? "default" : "secondary"}>
                  {year.active ? "Ativo" : "Inativo"}
                </Badge>

                <Badge variant="outline">
                  {year.semesters?.length || 0} semestres
                </Badge>

                {/* Ações */}
                <div className="flex gap-1">
                  {onAddSemester && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onAddSemester(year.id)}
                      className="h-7 w-7 p-0"
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  )}
                  {onEditYear && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onEditYear(year)}
                      className="h-7 w-7 p-0"
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                  )}
                  {onToggleYearStatus && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onToggleYearStatus(year.id, !year.active)}
                      className="h-7 w-7 p-0"
                      title={year.active ? "Desativar ano" : "Reativar ano"}
                    >
                      {year.active ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    </Button>
                  )}
                  {onRemoveYear && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onRemoveYear(year.id)}
                      className="h-7 w-7 p-0 text-destructive"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Semestres do ano */}
              {expandedYears.has(year.id) && year.semesters && (
                <div className="ml-6 space-y-1">
                  {year.semesters.map((semester) => (
                    <div key={semester.id} className="space-y-1">
                      {/* Nó do Semestre */}
                      <div className={cn(
                        "flex items-center gap-2 p-2 rounded-md hover:bg-accent/50 transition-colors",
                        !semester.active && "opacity-50"
                      )}>
                        <button
                          onClick={() => toggleSemester(semester.id)}
                          className="p-1 hover:bg-accent rounded"
                        >
                          {expandedSemesters.has(semester.id) ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </button>

                        <BookOpen className="h-4 w-4 text-primary" />

                        <span className="font-medium flex-1">
                          {semester.semester}º Semestre
                        </span>

                        <Badge variant={semester.active ? "default" : "secondary"}>
                          {semester.active ? "Ativo" : "Inativo"}
                        </Badge>

                        {semester.turno && semester.turno.length > 0 && (
                          <Badge variant="outline">
                            {semester.turno.length} turnos
                          </Badge>
                        )}

                        {/* Ações */}
                        <div className="flex gap-1">
                          {onAddDiscipline && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => onAddDiscipline(semester.id)}
                              className="h-7 w-7 p-0"
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          )}
                          {onEditSemester && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => onEditSemester(semester)}
                              className="h-7 w-7 p-0"
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                          )}
                          {onToggleSemesterStatus && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => onToggleSemesterStatus(semester.id, !semester.active)}
                              className="h-7 w-7 p-0"
                              title={semester.active ? "Desativar semestre" : "Reativar semestre"}
                            >
                              {semester.active ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                            </Button>
                          )}
                          {onRemoveSemester && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => onRemoveSemester(semester.id)}
                              className="h-7 w-7 p-0 text-destructive"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </div>

                      {/* Turnos do semestre */}
                      {expandedSemesters.has(semester.id) && semester.turno && semester.turno.length > 0 && (
                        <div className="ml-6 space-y-1">
                          {semester.turno.map((turno) => {
                            const turnoKey = `${semester.id}-${turno}`;
                            const disciplines = getDisciplinesForTurno(semester, turno);
                            
                            return (
                              <div key={turnoKey} className="space-y-1">
                                {/* Nó do Turno */}
                                <div className="flex items-center gap-2 p-2 rounded-md hover:bg-accent/50 transition-colors">
                                  <button
                                    onClick={() => toggleTurno(turnoKey)}
                                    className="p-1 hover:bg-accent rounded"
                                  >
                                    {expandedTurnos.has(turnoKey) ? (
                                      <ChevronDown className="h-4 w-4" />
                                    ) : (
                                      <ChevronRight className="h-4 w-4" />
                                    )}
                                  </button>

                                  <GraduationCap className="h-4 w-4 text-primary" />

                                  <span className="flex-1">
                                    {getTurnoLabel(turno)}
                                  </span>

                                  <Badge variant="outline">
                                    {disciplines.length} disciplinas
                                  </Badge>

                                  {/* Ações do Turno */}
                                  <div className="flex gap-1">
                                    {onAddDiscipline && (
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => onAddDiscipline(semester.id, turno)}
                                        className="h-7 w-7 p-0"
                                        title="Adicionar disciplina"
                                      >
                                        <Plus className="h-3 w-3" />
                                      </Button>
                                    )}
                                    {onEditSemester && (
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => onEditSemester(semester)}
                                        className="h-7 w-7 p-0"
                                        title="Editar turnos do semestre"
                                      >
                                        <Edit className="h-3 w-3" />
                                      </Button>
                                    )}
                                    {onDeleteTurno && disciplines.length === 0 && (
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => onDeleteTurno(semester.id, turno)}
                                        className="h-7 w-7 p-0 text-destructive"
                                        title="Excluir turno"
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    )}
                                  </div>
                                </div>

                                {/* Disciplinas do turno */}
                                {expandedTurnos.has(turnoKey) && disciplines.length > 0 && (
                                  <div className="ml-6 space-y-1">
                                    {disciplines.map((discipline) => (
                                      <div
                                        key={discipline.id}
                                        className={cn(
                                          "flex items-center gap-2 p-2 rounded-md hover:bg-accent/50 transition-colors",
                                          !discipline.active && "opacity-50"
                                        )}
                                      >
                                        <div className="w-4" /> {/* Espaço para alinhamento */}
                                        
                                        <BookOpen className="h-3 w-3 text-muted-foreground" />

                                        <span className="flex-1 text-sm">
                                          {discipline.name}
                                        </span>

                                        <Badge variant={discipline.active ? "default" : "secondary"} className="text-xs">
                                          {discipline.active ? "Ativa" : "Inativa"}
                                        </Badge>

                                        {discipline.teachers && discipline.teachers.length > 0 && (
                                          <Badge variant="outline" className="text-xs">
                                            {discipline.teachers.length} docente{discipline.teachers.length > 1 ? 's' : ''}
                                          </Badge>
                                        )}

                                        {/* Ações */}
                                        <div className="flex gap-1">
                                          {onAddTeacher && (
                                            <Button
                                              size="sm"
                                              variant="ghost"
                                              onClick={() => onAddTeacher(discipline.id)}
                                              className="h-6 w-6 p-0"
                                              title="Adicionar docente"
                                            >
                                              <Plus className="h-3 w-3" />
                                            </Button>
                                          )}
                                          {onEditDiscipline && (
                                            <Button
                                              size="sm"
                                              variant="ghost"
                                              onClick={() => onEditDiscipline(discipline, semester.id)}
                                              className="h-6 w-6 p-0"
                                            >
                                              <Edit className="h-3 w-3" />
                                            </Button>
                                          )}
                                          {onToggleDisciplineStatus && (
                                            <Button
                                              size="sm"
                                              variant="ghost"
                                              onClick={() => onToggleDisciplineStatus(discipline.id, !discipline.active)}
                                              className="h-6 w-6 p-0"
                                              title={discipline.active ? "Desativar disciplina" : "Reativar disciplina"}
                                            >
                                              {discipline.active ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                                            </Button>
                                          )}
                                          {onRemoveDiscipline && (
                                            <Button
                                              size="sm"
                                              variant="ghost"
                                              onClick={() => onRemoveDiscipline(discipline.id, semester.id, turno)}
                                              className="h-6 w-6 p-0 text-destructive"
                                            >
                                              <Trash2 className="h-3 w-3" />
                                            </Button>
                                          )}
                                        </div>

                                        {/* Lista de docentes da disciplina */}
                                        {discipline.teachers && discipline.teachers.length > 0 && (
                                          <div className="ml-10 mt-1 space-y-1">
                                            {discipline.teachers
                                              .filter((teacher: any) => teacher.user)
                                              .map((teacher: any) => (
                                                <div 
                                                  key={teacher.id}
                                                  className={cn(
                                                    "flex items-center gap-2 p-1.5 rounded text-xs hover:bg-accent/30 transition-colors",
                                                    !teacher.active && "opacity-50"
                                                  )}
                                                >
                                                  <GraduationCap className="h-3 w-3" />
                                                  <span className="flex-1">{teacher.user.name}</span>
                                                  
                                                  <Badge variant={teacher.active ? "secondary" : "outline"} className="text-xs">
                                                    {teacher.role === 'titular' ? 'Titular' : 'Substituto'}
                                                  </Badge>

                                                  {!teacher.active && (
                                                    <Badge variant="destructive" className="text-xs">
                                                      Inativo
                                                    </Badge>
                                                  )}

                                                  {/* Ações do Docente */}
                                                  <div className="flex gap-1">
                                                    {onEditTeacher && (
                                                      <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => onEditTeacher(teacher, discipline.id)}
                                                        className="h-5 w-5 p-0"
                                                        title="Editar docente"
                                                      >
                                                        <Edit className="h-2.5 w-2.5" />
                                                      </Button>
                                                    )}
                                                    {onToggleTeacherStatus && (
                                                      <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => onToggleTeacherStatus(teacher.id, discipline.id, !teacher.active)}
                                                        className="h-5 w-5 p-0"
                                                        title={teacher.active ? "Desativar docente" : "Reativar docente"}
                                                      >
                                                        {teacher.active ? <EyeOff className="h-2.5 w-2.5" /> : <Eye className="h-2.5 w-2.5" />}
                                                      </Button>
                                                    )}
                                                    {onRemoveTeacher && (
                                                      <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => onRemoveTeacher(teacher.id, discipline.id)}
                                                        className="h-5 w-5 p-0 text-destructive"
                                                        title="Remover docente"
                                                      >
                                                        <Trash2 className="h-2.5 w-2.5" />
                                                      </Button>
                                                    )}
                                                  </div>
                                                </div>
                                              ))}
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>Nenhum ano cadastrado</p>
            {onAddYear && (
              <Button size="sm" className="mt-4" onClick={onAddYear}>
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Primeiro Ano
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
