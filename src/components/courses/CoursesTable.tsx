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
import { Pencil, Trash, Power, PowerOff } from 'lucide-react';
import { Course } from '@/types/courseTypes';
import { cn } from '@/lib/utils';

interface CoursesTableProps {
  courses: Course[];
  loading: boolean;
  selectedCourseId?: string;
  onSelectCourse?: (course: Course) => void;
  onEdit: (course: Course) => void;
  onDelete: (course: Course) => void;
  onToggleStatus: (course: Course) => void;
}

const CoursesTable: React.FC<CoursesTableProps> = ({ 
  courses, 
  loading,
  selectedCourseId,
  onSelectCourse,
  onEdit, 
  onDelete,
  onToggleStatus
}) => {
  return (
    <div className="border rounded-md overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome do Curso</TableHead>
            <TableHead>Nível</TableHead>
            <TableHead>Formação</TableHead>
            <TableHead>Grupo</TableHead>
            <TableHead>Turnos</TableHead>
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
                <TableCell className="font-medium">{course.name}</TableCell>
                <TableCell>
                  {course.nivel ? <Badge variant="outline">{course.nivel}</Badge> : '-'}
                </TableCell>
                <TableCell>
                  {course.formacao ? <Badge variant="secondary">{course.formacao}</Badge> : '-'}
                </TableCell>
                <TableCell>{course.group?.name || '-'}</TableCell>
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
                <TableCell>
                  <Badge variant={course.active ? "default" : "destructive"}>
                    {course.active ? "Ativo" : "Inativo"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline" 
                      size="icon"
                      onClick={() => onEdit(course)}
                      title="Editar curso"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant={course.active ? "outline" : "default"}
                      size="icon"
                      onClick={() => onToggleStatus(course)}
                      title={course.active ? "Desativar curso" : "Ativar curso"}
                    >
                      {course.active ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
                    </Button>
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => onDelete(course)}
                      title="Excluir curso"
                    >
                      <Trash className="h-4 w-4" />
                    </Button>
                  </div>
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
