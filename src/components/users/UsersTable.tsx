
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
import { Eye, Pencil, UserMinus, MoreHorizontal, ArrowUpDown, ArrowUp, ArrowDown, KeyRound, QrCode, UserCheck } from 'lucide-react';
import { User, UsersSorting } from '@/hooks/useUsers';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useIsMobile } from '@/hooks/use-mobile';
import { Skeleton } from '@/components/ui/skeleton';

interface UsersTableProps {
  users: User[];
  loading: boolean;
  sorting: UsersSorting;
  onRemove: (user: User) => void;
  onReactivate?: (user: User) => void;
  onEdit?: (user: User) => void;
  onView?: (user: User) => void;
  onResetPassword?: (user: User) => void;
  onGenerateCode?: (user: User) => void;
  onSort: (column: UsersSorting['sortBy']) => void;
}

export const UsersTable: React.FC<UsersTableProps> = ({
  users,
  loading,
  sorting,
  onRemove,
  onReactivate,
  onEdit,
  onView,
  onResetPassword,
  onGenerateCode,
  onSort
}) => {
  const isMobile = useIsMobile();

  // ✅ SEGURANÇA: Verificar se dados sensíveis estão ofuscados
  const isObfuscated = (value: string | null) => {
    return value === '***@***' || value === '***';
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd/MM/yyyy', { locale: pt });
    } catch (e) {
      return dateString;
    }
  };

  const SortableHeader = ({ 
    column, 
    children, 
    className = '' 
  }: { 
    column: UsersSorting['sortBy']; 
    children: React.ReactNode;
    className?: string;
  }) => {
    const isActive = sorting.sortBy === column;
    return (
      <TableHead className={className}>
        <Button
          variant="ghost"
          onClick={() => onSort(column)}
          className="h-8 px-2 hover:bg-muted/50"
        >
          {children}
          {isActive ? (
            sorting.sortOrder === 'asc' ? (
              <ArrowUp className="ml-2 h-4 w-4" />
            ) : (
              <ArrowDown className="ml-2 h-4 w-4" />
            )
          ) : (
            <ArrowUpDown className="ml-2 h-4 w-4 opacity-50" />
          )}
        </Button>
      </TableHead>
    );
  };

  if (loading) {
    return (
      <div className="w-full overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <SortableHeader column="name" className="min-w-[150px]">Nome</SortableHeader>
              <SortableHeader column="type" className="min-w-[100px]">Tipo</SortableHeader>
              {!isMobile && <TableHead className="min-w-[120px]">Matrícula/CPF</TableHead>}
              {!isMobile && <SortableHeader column="email" className="min-w-[200px]">E-mail</SortableHeader>}
              {!isMobile && <SortableHeader column="created_at" className="min-w-[120px]">Cadastrado em</SortableHeader>}
              <TableHead className="text-right min-w-[100px]">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                {!isMobile && <TableCell><Skeleton className="h-4 w-28" /></TableCell>}
                {!isMobile && <TableCell><Skeleton className="h-4 w-40" /></TableCell>}
                {!isMobile && <TableCell><Skeleton className="h-4 w-24" /></TableCell>}
                <TableCell className="text-right"><Skeleton className="h-8 w-24 ml-auto" /></TableCell>
              </TableRow>
            ))}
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
            <SortableHeader column="name" className="min-w-[150px]">Nome</SortableHeader>
            <SortableHeader column="type" className="min-w-[100px]">Tipo</SortableHeader>
            {!isMobile && <TableHead className="min-w-[120px]">Matrícula/CPF</TableHead>}
            {!isMobile && <SortableHeader column="email" className="min-w-[200px]">E-mail</SortableHeader>}
            {!isMobile && <SortableHeader column="created_at" className="min-w-[120px]">Cadastrado em</SortableHeader>}
            <TableHead className="text-right min-w-[100px]">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map(user => (
            <TableRow key={user.id} className={user.active === false ? 'opacity-60' : ''}>
              <TableCell className="font-medium">
                <div>
                  <div className="font-medium text-sm sm:text-base flex items-center gap-2">
                    {user.name}
                    {user.active === false && (
                      <Badge variant="secondary" className="text-xs">Inativo</Badge>
                    )}
                  </div>
                  {isMobile && (
                    <div className="text-xs text-muted-foreground mt-1 space-y-1">
                      <div className="flex items-center gap-1">
                        <span className="font-medium">ID:</span>
                        <span className={`break-all ${isObfuscated(user.identifier) ? 'text-muted-foreground italic' : ''}`}>
                          {user.identifier}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-medium">Email:</span>
                        <span className={`break-all ${isObfuscated(user.email) ? 'text-muted-foreground italic' : ''}`}>
                          {user.email}
                        </span>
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
              {!isMobile && (
                <TableCell className={`text-sm ${isObfuscated(user.identifier) ? 'text-muted-foreground italic' : ''}`}>
                  {user.identifier}
                </TableCell>
              )}
              {!isMobile && (
                <TableCell className={`text-sm break-all ${isObfuscated(user.email) ? 'text-muted-foreground italic' : ''}`}>
                  {user.email}
                </TableCell>
              )}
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
                      <DropdownMenuItem onClick={() => onResetPassword && onResetPassword(user)}>
                        <KeyRound className="mr-2 h-4 w-4" />
                        Redefinir Senha
                      </DropdownMenuItem>
                      {onGenerateCode && (
                        <DropdownMenuItem onClick={() => onGenerateCode(user)}>
                          <KeyRound className="mr-2 h-4 w-4" />
                          Gerar Código de Ativação
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      {user.active === false ? (
                        <DropdownMenuItem 
                          onClick={() => onReactivate && onReactivate(user)}
                          className="text-green-600"
                        >
                          <UserCheck className="mr-2 h-4 w-4" />
                          Reativar
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem 
                          onClick={() => onRemove(user)}
                          className="text-destructive"
                        >
                          <UserMinus className="mr-2 h-4 w-4" />
                          Desativar/Excluir
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <div className="flex justify-end gap-1">
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => onView && onView(user)}
                      title="Visualizar"
                    >
                      <Eye className="h-3 w-3" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => onEdit && onEdit(user)}
                      title="Editar"
                    >
                      <Pencil className="h-3 w-3" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => onResetPassword && onResetPassword(user)}
                      title="Redefinir Senha"
                    >
                      <KeyRound className="h-3 w-3" />
                    </Button>
                    {onGenerateCode && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => onGenerateCode(user)}
                        title="Gerar Código de Ativação"
                      >
                        <QrCode className="h-3 w-3" />
                      </Button>
                    )}
                    {user.active === false ? (
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="h-8 w-8 p-0 text-green-600 hover:text-green-700"
                        onClick={() => onReactivate && onReactivate(user)}
                        title="Reativar usuário"
                      >
                        <UserCheck className="h-3 w-3" />
                      </Button>
                    ) : (
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        onClick={() => onRemove(user)}
                        title="Desativar/Excluir usuário"
                      >
                        <UserMinus className="h-3 w-3" />
                      </Button>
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
