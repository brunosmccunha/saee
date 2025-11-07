import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Profile } from '@/types/permissionGroups';
import { Search, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface BulkAddUsersDialogProps {
  open: boolean;
  profile: Profile | null;
  existingUserIds: string[];
  onClose: () => void;
  onAdd: (profileId: string, userIds: string[]) => Promise<boolean>;
}

interface UserWithBond {
  id: string;
  name: string;
  email: string;
  type: string;
  identifier: string;
  bond_id: string;
  course_name?: string;
  turno?: string;
}

const BulkAddUsersDialog: React.FC<BulkAddUsersDialogProps> = ({
  open,
  profile,
  existingUserIds,
  onClose,
  onAdd
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState<UserWithBond[]>([]);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const { toast } = useToast();

  const USERS_PER_PAGE = 10;

  useEffect(() => {
    if (open && profile) {
      fetchUsers();
    }
  }, [open, profile, searchTerm, currentPage]);

  const fetchUsers = async () => {
    if (!profile) return;

    setIsLoading(true);
    try {
      const isStudentProfile = profile.profile_type === 'student';
      const offset = (currentPage - 1) * USERS_PER_PAGE;

      // Buscar usuários com vínculos ativos compatíveis com o tipo do perfil
      let query = supabase
        .from('user_bonds')
        .select(`
          id,
          user_id,
          identifier,
          type,
          course_id,
          turno,
          users!inner (
            id,
            name,
            email,
            type
          ),
          courses (
            name
          )
        `, { count: 'exact' })
        .eq('active', true);

      // Excluir usuários que já foram adicionados ao perfil
      if (existingUserIds.length > 0) {
        query = query.not('user_id', 'in', `(${existingUserIds.join(',')})`);
      }

      // Filtrar por tipo de perfil
      const isGuardianProfile = profile.profile_type === 'guardian';
      
      if (isStudentProfile) {
        query = query.eq('type', 'Estudante');
      } else if (isGuardianProfile) {
        query = query.eq('type', 'Responsável');
      } else {
        query = query.in('type', ['Docente', 'TAE', 'Colaborador Externo']);
      }

      // Busca por nome ou email
      if (searchTerm.trim()) {
        query = query.or(`users.name.ilike.%${searchTerm}%,users.email.ilike.%${searchTerm}%`);
      }

      const { data, error, count } = await query
        .order('users(name)')
        .range(offset, offset + USERS_PER_PAGE - 1);

      if (error) throw error;

      setTotalUsers(count || 0);

      // Transformar dados
      const transformedUsers: UserWithBond[] = (data || []).map((bond: any) => ({
        id: bond.user_id,
        name: bond.users.name,
        email: bond.users.email,
        type: bond.type,
        identifier: bond.identifier,
        bond_id: bond.id,
        course_name: bond.courses?.name,
        turno: bond.turno
      }));

      setUsers(transformedUsers);
    } catch (error: any) {
      console.error('Erro ao buscar usuários:', error);
      toast({
        variant: 'destructive',
        title: 'Erro ao carregar usuários',
        description: error.message
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleUser = (userId: string) => {
    setSelectedUserIds(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    const currentPageIds = users.map(u => u.id);
    const allCurrentPageSelected = currentPageIds.every(id => selectedUserIds.includes(id));
    
    if (allCurrentPageSelected) {
      // Remove APENAS os usuários da página atual
      setSelectedUserIds(prev => prev.filter(id => !currentPageIds.includes(id)));
    } else {
      // Adiciona os usuários da página atual que ainda não estão selecionados
      setSelectedUserIds(prev => {
        const newIds = currentPageIds.filter(id => !prev.includes(id));
        return [...prev, ...newIds];
      });
    }
  };

  const handleAdd = async () => {
    if (!profile || selectedUserIds.length === 0) return;

    setIsAdding(true);
    try {
      const success = await onAdd(profile.id, selectedUserIds);
      if (success) {
        resetAndClose();
      }
    } finally {
      setIsAdding(false);
    }
  };

  const resetAndClose = () => {
    setSearchTerm('');
    setSelectedUserIds([]);
    setCurrentPage(1);
    setUsers([]);
    onClose();
  };

  const totalPages = Math.ceil(totalUsers / USERS_PER_PAGE);

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && resetAndClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Adicionar Múltiplos Usuários: {profile?.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 flex-1">
          {/* Busca */}
          <div className="space-y-2">
            <Label htmlFor="search">Buscar por nome ou email</Label>
            <div className="flex gap-2">
              <Input
                id="search"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Digite o nome ou email"
                className="flex-1"
              />
              <Button variant="outline" size="icon">
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Contador de selecionados */}
          {selectedUserIds.length > 0 && (
            <div className="flex items-center justify-between p-3 bg-muted rounded-md">
              <span className="text-sm font-medium">
                {selectedUserIds.length} usuário(s) selecionado(s)
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedUserIds([])}
              >
                Limpar seleção
              </Button>
            </div>
          )}

          {/* Lista de usuários */}
          <div className="border rounded-md">
            {/* Header com checkbox "Selecionar todos" */}
            {users.length > 0 && (
              <div className="p-3 border-b bg-muted/50 flex items-center gap-3">
                <Checkbox
                  checked={users.length > 0 && users.every(u => selectedUserIds.includes(u.id))}
                  onCheckedChange={handleSelectAll}
                />
                <span className="text-sm font-medium">
                  Selecionar todos desta página ({users.length} disponíveis)
                </span>
              </div>
            )}

            {/* Lista */}
            <div className="divide-y max-h-96 overflow-y-auto">
              {isLoading ? (
                <div className="p-8 text-center text-muted-foreground">
                  Carregando usuários...
                </div>
              ) : users.length > 0 ? (
                users.map((user) => (
                  <div
                    key={user.id}
                    className="p-3 flex items-start gap-3 hover:bg-muted/50"
                  >
                    <Checkbox
                      checked={selectedUserIds.includes(user.id)}
                      onCheckedChange={() => handleToggleUser(user.id)}
                      className="mt-1"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{user.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        <Badge variant="outline" className="text-xs">
                          {user.type}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {user.identifier}
                        </Badge>
                        {user.course_name && (
                          <Badge variant="outline" className="text-xs">
                            {user.course_name} {user.turno && `(${user.turno})`}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-muted-foreground">
                  Nenhum usuário encontrado
                </div>
              )}
            </div>
          </div>

          {/* Paginação */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1 || isLoading}
              >
                Anterior
              </Button>
              <span className="text-sm text-muted-foreground">
                Página {currentPage} de {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages || isLoading}
              >
                Próxima
              </Button>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={resetAndClose} disabled={isAdding}>
            Cancelar
          </Button>
          <Button
            onClick={handleAdd}
            disabled={selectedUserIds.length === 0 || isAdding}
            className="bg-brasil-green hover:bg-brasil-green/90"
          >
            {isAdding ? 'Adicionando...' : `Adicionar ${selectedUserIds.length} usuário(s)`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default BulkAddUsersDialog;
