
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
import { Pencil, Trash2, Users } from 'lucide-react';
import { Discipline } from '@/hooks/useDisciplines';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';

interface DisciplinesTableProps {
  disciplines: Discipline[];
  loading: boolean;
  onDelete: (disciplineId: string) => void;
  onEdit?: (discipline: Discipline) => void;
  onManageUsers?: (discipline: Discipline) => void;
}

export const DisciplinesTable: React.FC<DisciplinesTableProps> = ({
  disciplines,
  loading,
  onDelete,
  onEdit,
  onManageUsers
}) => {
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd/MM/yyyy', { locale: pt });
    } catch (e) {
      return dateString;
    }
  };

  if (loading) {
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Código</TableHead>
            <TableHead className="hidden md:table-cell">Descrição</TableHead>
            <TableHead className="hidden md:table-cell">Criado em</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell colSpan={5} className="text-center py-8">
              Carregando disciplinas...
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
  }

  if (disciplines.length === 0) {
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Código</TableHead>
            <TableHead className="hidden md:table-cell">Descrição</TableHead>
            <TableHead className="hidden md:table-cell">Criado em</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
              Nenhuma disciplina encontrada.
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nome</TableHead>
          <TableHead>Código</TableHead>
          <TableHead className="hidden md:table-cell">Descrição</TableHead>
          <TableHead className="hidden md:table-cell">Criado em</TableHead>
          <TableHead className="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {disciplines.map(discipline => (
          <TableRow key={discipline.id}>
            <TableCell className="font-medium">{discipline.name}</TableCell>
            <TableCell>{discipline.code}</TableCell>
            <TableCell className="hidden md:table-cell">
              {discipline.description || '-'}
            </TableCell>
            <TableCell className="hidden md:table-cell">
              {formatDate(discipline.created_at)}
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-2">
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => onManageUsers && onManageUsers(discipline)}
                  title="Gerenciar Professores"
                >
                  <Users className="h-4 w-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => onEdit && onEdit(discipline)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="text-red-500 hover:text-red-700"
                  onClick={() => onDelete(discipline.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
