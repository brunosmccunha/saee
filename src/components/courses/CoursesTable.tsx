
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
import { Eye, Pencil, Trash, BookOpen } from 'lucide-react';
import { Course } from '@/types/courseTypes';

interface CoursesTableProps {
  courses: Course[];
  loading: boolean;
  onView: (course: Course) => void;
  onEdit: (course: Course) => void;
  onDelete: (course: Course) => void;
  onManageDisciplines: (course: Course) => void;
}

const CoursesTable: React.FC<CoursesTableProps> = ({ 
  courses, 
  loading, 
  onView,
  onEdit, 
  onDelete,
  onManageDisciplines
}) => {
  return (
    <div className="border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome do Curso</TableHead>
            <TableHead>Ano</TableHead>
            <TableHead>Semestre</TableHead>
            <TableHead>Grupo</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {courses.length > 0 ? (
            courses.map(course => (
              <TableRow key={course.id}>
                <TableCell className="font-medium">{course.name}</TableCell>
                <TableCell>{course.year}</TableCell>
                <TableCell>{course.semester}º</TableCell>
                <TableCell>{course.group?.name || 'Nenhum'}</TableCell>
                <TableCell>
                  <span className={course.active ? "text-green-600" : "text-destructive"}>
                    {course.active ? "Ativo" : "Inativo"}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => onView(course)}
                      title="Visualizar detalhes"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => onManageDisciplines(course)}
                      title="Gerenciar disciplinas"
                    >
                      <BookOpen className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => onEdit(course)}
                      title="Editar curso"
                    >
                      <Pencil className="h-4 w-4" />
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
              <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                {loading ? 'Carregando cursos...' : 'Nenhum curso encontrado com os critérios de filtro.'}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default CoursesTable;
