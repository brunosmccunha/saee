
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
import { Eye, Pencil, Trash2, MoreHorizontal } from 'lucide-react';
import { User } from '@/hooks/useUsers';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useIsMobile } from '@/hooks/use-mobile';

interface UsersTableProps {
  users: User[];
  loading: boolean;
  onDelete: (userId: string) => void;
  onEdit?: (user: User) => void;
  onView?: (user: User) => void;
}

export const UsersTable: React.FC<UsersTableProps> = ({
  users,
  loading,
  onDelete,
  onEdit,
  onView
}) => {
  const isMobile = useIsMobile();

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
              <TableHead className="min-w-[100px]">Tipo</TableHead>
              {!isMobile && <TableHead className="min-w-[120px]">Matrícula/CPF</TableHead>}
              {!isMobile && <TableHead className="min-w-[200px]">E-mail</TableHead>}
              {!isMobile && <TableHead className="min-w-[120px]">Cadastrado em</TableHead>}
              <TableHead className="text-right min-w-[100px]">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell colSpan={isMobile ? 3 : 6} className="text-center py-8">
                Carregando usuários...
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="w-full overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-[150px]">Nome</TableHead>
              <TableHead className="min-w-[100px]">Tipo</TableHead>
              {!isMobile && <TableHead className="min-w-[120px]">Matrícula/CPF</TableHead>}
              {!isMobile && <TableHead className="min-w-[200px]">E-mail</TableHead>}
              {!isMobile && <TableHead className="min-w-[120px]">Cadastrado em</TableHead>}
              <TableHead className="text-right min-w-[100px]">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell colSpan={isMobile ? 3 : 6} className="text-center py-8 text-muted-foreground">
                Nenhum usuário encontrado com os critérios de busca.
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
            <TableHead className="min-w-[150px]">Nome</TableHead>
            <TableHead className="min-w-[100px]">Tipo</TableHead>
            {!isMobile && <TableHead className="min-w-[120px]">Matrícula/CPF</TableHead>}
            {!isMobile && <TableHead className="min-w-[200px]">E-mail</TableHead>}
            {!isMobile && <TableHead className="min-w-[120px]">Cadastrado em</TableHead>}
            <TableHead className="text-right min-w-[100px]">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map(user => (
            <TableRow key={user.id}>
              <TableCell className="font-medium">
                <div>
                  <div className="font-medium text-sm sm:text-base">{user.name}</div>
                  {isMobile && (
                    <div className="text-xs text-muted-foreground mt-1 space-y-1">
                      <div className="flex items-center gap-1">
                        <span className="font-medium">ID:</span>
                        <span className="break-all">{user.identifier}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-medium">Email:</span>
                        <span className="break-all">{user.email}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-medium">Cadastro:</span>
                        <span>{formatDate(user.created_at)}</span>
                      </div>
                    </div>
                  )}
                </div>
              </TableCell>
              <TableCell className="text-sm">{user.type}</TableCell>
              {!isMobile && <TableCell className="text-sm">{user.identifier}</TableCell>}
              {!isMobile && <TableCell className="text-sm break-all">{user.email}</TableCell>}
              {!isMobile && <TableCell className="text-sm">{formatDate(user.created_at)}</TableCell>}
              <TableCell className="text-right">
                {isMobile ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={() => onView && onView(user)}>
                        <Eye className="mr-2 h-4 w-4" />
                        Visualizar
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onEdit && onEdit(user)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => onDelete(user.id)}
                        className="text-red-600"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Excluir
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <div className="flex justify-end gap-1">
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => onView && onView(user)}
                    >
                      <Eye className="h-3 w-3" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => onEdit && onEdit(user)}
                    >
                      <Pencil className="h-3 w-3" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                      onClick={() => onDelete(user.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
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
