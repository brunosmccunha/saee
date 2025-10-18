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
import { Pencil, Trash, FolderTree } from 'lucide-react';
import { Course } from '@/types/courseTypes';

interface CoursesTableProps {
  courses: Course[];
  loading: boolean;
  onManageHierarchy: (course: Course) => void;
  onEdit: (course: Course) => void;
  onDelete: (course: Course) => void;
}

const CoursesTable: React.FC<CoursesTableProps> = ({ 
  courses, 
  loading, 
  onManageHierarchy,
  onEdit, 
  onDelete
}) => {
  return (
    <div className="border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome do Curso</TableHead>
            <TableHead>Grupo</TableHead>
            <TableHead>Anos</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {courses.length > 0 ? (
            courses.map(course => (
              <TableRow key={course.id}>
                <TableCell className="font-medium">{course.name}</TableCell>
                <TableCell>{course.group?.name || 'Nenhum'}</TableCell>
                <TableCell>
                  {course.years && course.years.length > 0
                    ? course.years.map(y => y.year).join(', ')
                    : 'Nenhum'
                  }
                </TableCell>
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
                      onClick={() => onManageHierarchy(course)}
                      title="Gerenciar anos e semestres"
                    >
                      <FolderTree className="h-4 w-4" />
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
              <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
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
