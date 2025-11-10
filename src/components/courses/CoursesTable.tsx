import React from 'react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Pencil, Trash, Power, PowerOff, MoreHorizontal, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { Course } from '@/types/courseTypes';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { RoleBasedAccess } from '@/components/auth/RoleBasedAccess';

interface CoursesTableProps {
  courses: Course[];
  loading: boolean;
  selectedCourseId?: string;
  onSelectCourse?: (course: Course) => void;
  onEdit: (course: Course) => void;
  onDelete: (course: Course) => void;
  onToggleStatus: (course: Course) => void;
  sortBy?: 'name' | 'nivel' | 'formacao' | 'group';
  sortOrder?: 'asc' | 'desc';
  onSort?: (column: 'name' | 'nivel' | 'formacao' | 'group') => void;
}

const CoursesTable: React.FC<CoursesTableProps> = ({ 
  courses, 
  loading,
  selectedCourseId,
  onSelectCourse,
  onEdit, 
  onDelete,
  onToggleStatus,
  sortBy,
  sortOrder,
  onSort
}) => {
  const isMobile = useIsMobile();

  const SortableHeader = ({ column, children }: { column: 'name' | 'nivel' | 'formacao' | 'group'; children: React.ReactNode }) => {
    const isActive = sortBy === column;
    const Icon = !isActive ? ArrowUpDown : sortOrder === 'asc' ? ArrowUp : ArrowDown;
    
    return (
      <TableHead>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-2 hover:bg-accent"
          onClick={() => onSort?.(column)}
        >
          {children}
          <Icon className="ml-2 h-3 w-3" />
        </Button>
      </TableHead>
    );
  };

  return (
    <div className="border rounded-md overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <SortableHeader column="name">Nome do Curso</SortableHeader>
            {!isMobile && <SortableHeader column="nivel">Nível</SortableHeader>}
            {!isMobile && <SortableHeader column="formacao">Formação</SortableHeader>}
            {!isMobile && <SortableHeader column="group">Grupo</SortableHeader>}
            {!isMobile && <TableHead>Turnos</TableHead>}
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {courses.length > 0 ? (
            courses.map(course => (
              <TableRow 
                key={course.id}
                onClick={() => onSelectCourse?.(course)}
                className={cn(
                  "cursor-pointer transition-colors hover:bg-accent",
                  selectedCourseId === course.id && "bg-accent/50 border-l-4 border-primary"
                )}
              >
                <TableCell className="font-medium">
                  <div>
                    <div className="text-sm sm:text-base">{course.name}</div>
                    {isMobile && (
                      <div className="text-xs text-muted-foreground mt-1 space-y-0.5">
                        {course.nivel && <div>Nível: {course.nivel}</div>}
                        {course.formacao && <div>Formação: {course.formacao}</div>}
                        {course.group?.name && <div>Grupo: {course.group.name}</div>}
                        {course.turnos && course.turnos.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {course.turnos.map((turno) => (
                              <Badge key={turno} variant="outline" className="text-xs">
                                {turno}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </TableCell>
                {!isMobile && (
                  <TableCell>
                    {course.nivel ? <Badge variant="outline">{course.nivel}</Badge> : '-'}
                  </TableCell>
                )}
                {!isMobile && (
                  <TableCell>
                    {course.formacao ? <Badge variant="secondary">{course.formacao}</Badge> : '-'}
                  </TableCell>
                )}
                {!isMobile && <TableCell>{course.group?.name || '-'}</TableCell>}
                {!isMobile && (
                  <TableCell>
                    {course.turnos && course.turnos.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {course.turnos.map((turno) => (
                          <Badge key={turno} variant="outline" className="text-xs">
                            {turno}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                )}
                <TableCell>
                  <Badge variant={course.active ? "default" : "destructive"} className="text-xs">
                    {course.active ? "Ativo" : "Inativo"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  {isMobile ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit(course); }}>
                          <Pencil className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onToggleStatus(course); }}>
                          {course.active ? <PowerOff className="mr-2 h-4 w-4" /> : <Power className="mr-2 h-4 w-4" />}
                          {course.active ? 'Desativar' : 'Ativar'}
                        </DropdownMenuItem>
                        <RoleBasedAccess requiredPermission="delete_course">
                          <DropdownMenuItem 
                            onClick={(e) => { e.stopPropagation(); onDelete(course); }}
                            className="text-red-600"
                          >
                            <Trash className="mr-2 h-4 w-4" />
                            Excluir
                          </DropdownMenuItem>
                        </RoleBasedAccess>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="outline" 
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => onEdit(course)}
                        title="Editar curso"
                      >
                        <Pencil className="h-3 w-3" />
                      </Button>
                      <Button 
                        variant="outline"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => onToggleStatus(course)}
                        title={course.active ? "Desativar curso" : "Ativar curso"}
                      >
                        {course.active ? <PowerOff className="h-3 w-3" /> : <Power className="h-3 w-3" />}
                      </Button>
                      <RoleBasedAccess requiredPermission="delete_course">
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                          onClick={() => onDelete(course)}
                          title="Excluir curso"
                        >
                          <Trash className="h-3 w-3" />
                        </Button>
                      </RoleBasedAccess>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                {loading ? 'Carregando cursos...' : 'Nenhum curso encontrado.'}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default CoursesTable;
