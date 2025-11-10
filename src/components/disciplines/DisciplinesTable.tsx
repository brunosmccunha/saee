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
import { Pencil, Trash2, Users, MoreHorizontal, Power, PowerOff, ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import { Discipline } from '@/hooks/useDisciplines';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useIsMobile } from '@/hooks/use-mobile';

interface DisciplinesTableProps {
  disciplines: Discipline[];
  loading: boolean;
  onDelete?: (disciplineId: string) => void;
  onToggleStatus?: (disciplineId: string, active: boolean) => void;
  onEdit?: (discipline: Discipline) => void;
  onManageUsers?: (discipline: Discipline) => void;
  isDocente?: boolean;
  sortBy: 'name' | 'created_at';
  sortOrder: 'asc' | 'desc';
  onSort: (field: 'name' | 'created_at') => void;
}

export const DisciplinesTable: React.FC<DisciplinesTableProps> = ({
  disciplines,
  loading,
  onDelete,
  onToggleStatus,
  onEdit,
  onManageUsers,
  isDocente = false,
  sortBy,
  sortOrder,
  onSort,
}) => {
  const isMobile = useIsMobile();

  const SortIcon = ({ field }: { field: 'name' | 'created_at' }) => {
    if (sortBy !== field) {
      return <ChevronsUpDown className="ml-2 h-4 w-4 text-muted-foreground" />;
    }
    return sortOrder === 'asc' ? (
      <ChevronUp className="ml-2 h-4 w-4" />
    ) : (
      <ChevronDown className="ml-2 h-4 w-4" />
    );
  };

  const SortableHeader = ({ field, children }: { field: 'name' | 'created_at'; children: React.ReactNode }) => (
    <TableHead
      className="cursor-pointer hover:bg-accent/50 transition-colors"
      onClick={() => onSort(field)}
    >
      <div className="flex items-center">
        {children}
        <SortIcon field={field} />
      </div>
    </TableHead>
  );

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd/MM/yyyy', { locale: pt });
    } catch (e) {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="w-full overflow-x-auto">
        <Table>
        <TableHeader>
            <TableRow>
              <TableHead className="min-w-[150px]">Nome</TableHead>
              {!isMobile && <TableHead className="min-w-[200px]">Descrição</TableHead>}
              {!isMobile && <TableHead className="min-w-[120px]">Criado em</TableHead>}
              <TableHead className="text-right min-w-[120px]">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell colSpan={isMobile ? 2 : 4} className="text-center py-8">
                Carregando disciplinas...
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    );
  }

  if (disciplines.length === 0) {
    return (
      <div className="w-full overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-[150px]">Nome</TableHead>
              {!isMobile && <TableHead className="min-w-[200px]">Descrição</TableHead>}
              {!isMobile && <TableHead className="min-w-[120px]">Criado em</TableHead>}
              <TableHead className="text-right min-w-[120px]">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell colSpan={isMobile ? 2 : 4} className="text-center py-8 text-muted-foreground">
                Nenhuma disciplina encontrada.
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <SortableHeader field="name">Nome</SortableHeader>
            {!isMobile && <TableHead className="min-w-[200px]">Descrição</TableHead>}
            {!isMobile && <SortableHeader field="created_at">Criado em</SortableHeader>}
            <TableHead className="text-right min-w-[120px]">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {disciplines.map(discipline => (
            <TableRow key={discipline.id}>
              <TableCell className="font-medium">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="font-medium text-sm sm:text-base">{discipline.name}</div>
                    <span className={`text-xs px-2 py-1 rounded ${
                      discipline.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {discipline.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>
                  {isMobile && (
                    <div className="text-xs text-muted-foreground mt-1 space-y-1">
                      {discipline.description && (
                        <div className="flex items-start gap-1">
                          <span className="font-medium shrink-0">Desc:</span>
                          <span className="break-words">{discipline.description}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <span className="font-medium">Criado:</span>
                        <span>{formatDate(discipline.created_at)}</span>
                      </div>
                    </div>
                  )}
                </div>
              </TableCell>
              {!isMobile && (
                <TableCell className="text-sm max-w-[200px]">
                  <div className="truncate" title={discipline.description || '-'}>
                    {discipline.description || '-'}
                  </div>
                </TableCell>
              )}
              {!isMobile && (
                <TableCell className="text-sm">
                  {formatDate(discipline.created_at)}
                </TableCell>
              )}
              <TableCell className="text-right">
                {isMobile ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      {!isDocente && (
                        <DropdownMenuItem onClick={() => onManageUsers && onManageUsers(discipline)}>
                          <Users className="mr-2 h-4 w-4" />
                          Gerenciar Professores
                        </DropdownMenuItem>
                      )}
                      {!isDocente && (
                        <>
                          <DropdownMenuItem onClick={() => onToggleStatus && onToggleStatus(discipline.id, !discipline.active)}>
                            {discipline.active ? <PowerOff className="mr-2 h-4 w-4" /> : <Power className="mr-2 h-4 w-4" />}
                            {discipline.active ? 'Desativar' : 'Ativar'}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onEdit && onEdit(discipline)}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => onDelete && onDelete(discipline.id)}
                            className="text-red-600"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Excluir
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <div className="flex justify-end gap-1">
                    {!isDocente && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => onManageUsers && onManageUsers(discipline)}
                        title="Gerenciar Professores"
                      >
                        <Users className="h-3 w-3" />
                      </Button>
                    )}
                    {!isDocente && (
                      <>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => onToggleStatus && onToggleStatus(discipline.id, !discipline.active)}
                          title={discipline.active ? "Desativar" : "Ativar"}
                        >
                          {discipline.active ? <PowerOff className="h-3 w-3" /> : <Power className="h-3 w-3" />}
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => onEdit && onEdit(discipline)}
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                          onClick={() => onDelete && onDelete(discipline.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </>
                    )}
                  </div>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
