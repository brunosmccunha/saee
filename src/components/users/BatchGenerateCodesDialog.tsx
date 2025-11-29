import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Download, Copy, Loader2, ArrowUpDown, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useBatchGenerateCodes, BatchGenerateResponse } from '@/hooks/useBatchGenerateCodes';
import { supabase } from '@/integrations/supabase/client';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { UsersPagination } from './UsersPagination';
import { debounce } from '@/lib/debounce';
import { Badge } from '@/components/ui/badge';

interface User {
  id: string;
  name: string;
  email: string;
  identifier: string;
  type: string;
}

interface BatchGenerateCodesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export const BatchGenerateCodesDialog: React.FC<BatchGenerateCodesDialogProps> = ({
  open,
  onOpenChange,
  onSuccess
}) => {
  const [step, setStep] = useState<'select' | 'result'>('select');
  const [typeFilter, setTypeFilter] = useState('');
  const [expiresInDays, setExpiresInDays] = useState(7);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [result, setResult] = useState<BatchGenerateResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  // Estados para paginação, busca e ordenação
  const [pagination, setPagination] = useState({ page: 1, pageSize: 25 });
  const [totalCount, setTotalCount] = useState(0);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'email' | 'type'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  const { toast } = useToast();
  const { generateBatchCodes, loading } = useBatchGenerateCodes();

  // Limpar seleções quando o filtro de tipo mudar
  useEffect(() => {
    setSelectedUsers([]);
  }, [typeFilter]);

  // Debounce search input to search query
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setSearchQuery(searchInput);
      setPagination(prev => ({ ...prev, page: 1 }));
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [searchInput]);

  // Fetch users when dialog opens or filters/pagination change
  useEffect(() => {
    if (open) {
      fetchUsers();
    }
  }, [open, pagination.page, pagination.pageSize, sortBy, sortOrder, searchQuery, typeFilter]);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      let query = supabase
        .from('users_pending_activation')
        .select('*', { count: 'exact' });

      // Aplicar filtro de busca
      if (searchQuery.trim()) {
        query = query.or(`name.ilike.%${searchQuery}%,email.ilike.%${searchQuery}%,identifier.ilike.%${searchQuery}%`);
      }

      // Aplicar filtro de tipo
      if (typeFilter) {
        query = query.eq('type', typeFilter);
      }

      // Aplicar ordenação
      query = query.order(sortBy, { ascending: sortOrder === 'asc' });

      // Aplicar paginação
      const from = (pagination.page - 1) * pagination.pageSize;
      const to = from + pagination.pageSize - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;

      setUsers(data || []);
      setTotalCount(count || 0);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar usuários",
        description: error.message,
      });
    } finally {
      setLoadingUsers(false);
    }
  };

  // Selecionar todos os usuários que atendem aos filtros atuais
  const handleSelectAllFiltered = async () => {
    setLoadingUsers(true);
    try {
      let query = supabase
        .from('users_pending_activation')
        .select('id');

      if (searchQuery.trim()) {
        query = query.or(`name.ilike.%${searchQuery}%,email.ilike.%${searchQuery}%,identifier.ilike.%${searchQuery}%`);
      }

      if (typeFilter) {
        query = query.eq('type', typeFilter);
      }

      const { data, error } = await query;

      if (error) throw error;

      const ids = (data || []).map(u => u.id);
      setSelectedUsers(ids);
      
      toast({
        title: "Usuários selecionados",
        description: typeFilter 
          ? `${ids.length} ${typeFilter}${ids.length !== 1 ? 's' : ''} selecionado${ids.length !== 1 ? 's' : ''}`
          : `${ids.length} usuários foram selecionados`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao selecionar usuários",
        description: error.message,
      });
    } finally {
      setLoadingUsers(false);
    }
  };

  const getSelectButtonText = () => {
    if (typeFilter && searchQuery) {
      return `Selecionar Todos os ${typeFilter} Filtrados (${totalCount})`;
    }
    if (typeFilter) {
      return `Selecionar Todos os ${typeFilter} (${totalCount})`;
    }
    if (searchQuery) {
      return `Selecionar Todos os Filtrados (${totalCount})`;
    }
    return `Selecionar Todos (${totalCount})`;
  };

  const handleToggleUser = (userId: string) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleGenerate = async () => {
    if (selectedUsers.length === 0) {
      toast({
        variant: "destructive",
        title: "Nenhum usuário selecionado",
        description: "Selecione pelo menos um usuário para gerar códigos.",
      });
      return;
    }

    setErrorMessage(null);
    
    try {
      const result = await generateBatchCodes(selectedUsers, expiresInDays);
      
      if (!result) {
        setErrorMessage('Falha ao gerar códigos. Verifique os logs no console para mais detalhes.');
        return;
      }
      
      // Se houve erros parciais, mostrar aviso
      if (result.errors > 0) {
        console.warn('⚠️ Alguns códigos falharam:', result.errors);
      }
      
      setResult(result);
      
      // ✅ Download automático do CSV após geração bem-sucedida
      if (result.csv) {
        const blob = new Blob([result.csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `codigos_ativacao_${new Date().getTime()}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        toast({
          title: "CSV baixado automaticamente",
          description: `${result.generated} códigos foram gerados e o arquivo CSV foi baixado`,
        });
      }
      
      setStep('result');
    } catch (error) {
      console.error('❌ Erro ao gerar códigos:', error);
      setErrorMessage(error instanceof Error ? error.message : 'Erro desconhecido ao gerar códigos');
    }
  };

  const handleDownloadCSV = () => {
    if (!result) return;
    
    const blob = new Blob([result.csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `codigos_ativacao_${new Date().getTime()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyAllLinks = () => {
    if (!result) return;
    
    const links = result.results
      .filter(r => r.activationUrl)
      .map(r => `${r.userName} (${r.userEmail}): ${r.activationUrl}`)
      .join('\n\n');
    
    navigator.clipboard.writeText(links);
    toast({
      title: "Links copiados",
      description: "Todos os links foram copiados para a área de transferência",
    });
  };

  const handleClose = () => {
    // Chamar onSuccess apenas se houve resultado válido
    if (result && result.generated > 0) {
      onSuccess?.();
    }
    
    setStep('select');
    setTypeFilter('');
    setExpiresInDays(7);
    setSelectedUsers([]);
    setResult(null);
    setErrorMessage(null);
    setSearchInput('');
    setSearchQuery('');
    setPagination({ page: 1, pageSize: 25 });
    setTotalCount(0);
    setSortBy('name');
    setSortOrder('asc');
    onOpenChange(false);
  };

  const handleSort = (column: 'name' | 'email' | 'type') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const handleSelectCurrentPage = () => {
    const currentPageIds = users.map(u => u.id);
    const allCurrentSelected = currentPageIds.every(id => selectedUsers.includes(id));
    
    if (allCurrentSelected) {
      // Desselecionar todos da página atual
      setSelectedUsers(prev => prev.filter(id => !currentPageIds.includes(id)));
    } else {
      // Selecionar todos da página atual
      setSelectedUsers(prev => [...new Set([...prev, ...currentPageIds])]);
    }
  };

  const handleDeselectAll = () => {
    setSelectedUsers([]);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Gerar Códigos de Ativação em Lote</DialogTitle>
          <DialogDescription>
            {step === 'select' && 'Selecione os usuários que receberão códigos de ativação'}
            {step === 'result' && 'Códigos gerados com sucesso'}
          </DialogDescription>
        </DialogHeader>

        {errorMessage && (
          <div className="bg-destructive/10 text-destructive px-4 py-3 rounded-lg border border-destructive/20">
            <p className="text-sm font-medium">❌ {errorMessage}</p>
            <button 
              onClick={() => {
                console.log('🐛 DEBUG - Estado do Dialog:', {
                  step,
                  selectedUsers,
                  expiresInDays,
                  result,
                  errorMessage,
                  loading
                });
              }}
              className="text-xs underline mt-2"
            >
              🐛 Debug (ver logs no console)
            </button>
          </div>
        )}

        {step === 'select' && (
          <div className="space-y-4">
            {/* Header com contadores */}
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                <Badge variant="secondary">
                  {totalCount} usuários pendentes
                </Badge>
                {selectedUsers.length > 0 && (
                  <Badge variant="default">
                    {selectedUsers.length} selecionados
                  </Badge>
                )}
              </div>
            </div>

            {/* Filtros sempre visíveis */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Buscar</Label>
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Nome, email ou matrícula..."
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      className="pl-8"
                    />
                  </div>
              </div>

              <div className="space-y-2">
                <Label>Tipo de Usuário</Label>
                <Select 
                  value={typeFilter || "__ALL__"} 
                  onValueChange={(value) => setTypeFilter(value === "__ALL__" ? '' : value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Todos os tipos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__ALL__">Todos os tipos</SelectItem>
                    <SelectItem value="Estudante">Estudante</SelectItem>
                    <SelectItem value="Docente">Docente</SelectItem>
                    <SelectItem value="Responsável">Responsável</SelectItem>
                    <SelectItem value="Técnico Administrativo em Educação">Técnico Administrativo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Botões de seleção */}
            <div className="flex justify-between items-center">
              <div className="text-sm text-muted-foreground">
                {selectedUsers.length} de {totalCount} usuários selecionados
              </div>
              <div className="flex gap-2 items-center flex-wrap">
                {(typeFilter || searchQuery) && (
                  <Badge variant="secondary">
                    Filtros ativos
                  </Badge>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSelectAllFiltered}
                  disabled={loadingUsers || totalCount === 0}
                  className={typeFilter || searchQuery ? 'border-primary' : ''}
                >
                  {getSelectButtonText()}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDeselectAll}
                  disabled={selectedUsers.length === 0}
                >
                  Limpar Seleção
                </Button>
              </div>
            </div>

            {/* Tabela de usuários */}
            {loadingUsers ? (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="h-6 w-6 animate-spin" />
                <span className="ml-2">Carregando usuários...</span>
              </div>
            ) : users.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground border rounded-md">
                <p className="mb-2">Nenhum usuário encontrado</p>
                <p className="text-sm">Todos os usuários já fizeram o primeiro acesso ou não há usuários cadastrados.</p>
              </div>
            ) : (
              <>
                <ScrollArea className="h-[400px] border rounded-md">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12">
                          <Checkbox
                            checked={users.length > 0 && users.every(u => selectedUsers.includes(u.id))}
                            onCheckedChange={handleSelectCurrentPage}
                          />
                        </TableHead>
                        <TableHead 
                          className="cursor-pointer hover:bg-muted/50" 
                          onClick={() => handleSort('name')}
                        >
                          <div className="flex items-center gap-1">
                            Nome
                            {sortBy === 'name' && (
                              <ArrowUpDown className="h-4 w-4" />
                            )}
                          </div>
                        </TableHead>
                        <TableHead 
                          className="cursor-pointer hover:bg-muted/50" 
                          onClick={() => handleSort('email')}
                        >
                          <div className="flex items-center gap-1">
                            Email
                            {sortBy === 'email' && (
                              <ArrowUpDown className="h-4 w-4" />
                            )}
                          </div>
                        </TableHead>
                        <TableHead 
                          className="cursor-pointer hover:bg-muted/50" 
                          onClick={() => handleSort('type')}
                        >
                          <div className="flex items-center gap-1">
                            Tipo
                            {sortBy === 'type' && (
                              <ArrowUpDown className="h-4 w-4" />
                            )}
                          </div>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <Checkbox
                              checked={selectedUsers.includes(user.id)}
                              onCheckedChange={() => handleToggleUser(user.id)}
                            />
                          </TableCell>
                          <TableCell className="font-medium">{user.name}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{user.type}</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>

                {/* Paginação */}
                <UsersPagination
                  currentPage={pagination.page}
                  totalPages={Math.ceil(totalCount / pagination.pageSize)}
                  totalCount={totalCount}
                  pageSize={pagination.pageSize}
                  onPageChange={(page) => setPagination(prev => ({ ...prev, page }))}
                  onPageSizeChange={(pageSize) => setPagination({ page: 1, pageSize })}
                />
              </>
            )}

            <div className="space-y-2">
              <Label htmlFor="expires">Válido por (dias)</Label>
              <Input
                id="expires"
                type="number"
                min={1}
                max={365}
                value={expiresInDays}
                onChange={(e) => setExpiresInDays(parseInt(e.target.value) || 7)}
              />
            </div>

            {errorMessage && (
              <div className="p-4 bg-destructive/10 text-destructive rounded-md text-sm">
                {errorMessage}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={handleClose}>
                Cancelar
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  console.log('🔍 [BatchGenerateCodesDialog] Debug Info:', {
                    selectedUsers,
                    totalUsers: users.length,
                    typeFilter,
                    expiresInDays,
                    searchQuery,
                    currentPage: pagination.page,
                    pageSize: pagination.pageSize,
                    totalCount,
                    sortBy,
                    sortOrder
                  });
                }}
              >
                🐛 Debug
              </Button>
              <Button 
                onClick={handleGenerate}
                disabled={selectedUsers.length === 0 || loading}
              >
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Gerar {selectedUsers.length > 0 ? `${selectedUsers.length} ` : ''}Código{selectedUsers.length !== 1 && 's'}
              </Button>
            </div>
          </div>
        )}

        {step === 'result' && result && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-muted p-4 rounded-lg">
                <div className="text-2xl font-bold">{result.total}</div>
                <div className="text-sm text-muted-foreground">Total</div>
              </div>
              <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">{result.generated}</div>
                <div className="text-sm text-muted-foreground">Gerados</div>
              </div>
              <div className="bg-red-50 dark:bg-red-950 p-4 rounded-lg">
                <div className="text-2xl font-bold text-red-600 dark:text-red-400">{result.errors}</div>
                <div className="text-sm text-muted-foreground">Erros</div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleDownloadCSV} className="flex-1">
                <Download className="mr-2 h-4 w-4" />
                Baixar CSV
              </Button>
              <Button onClick={handleCopyAllLinks} variant="outline" className="flex-1">
                <Copy className="mr-2 h-4 w-4" />
                Copiar Links
              </Button>
            </div>

            <ScrollArea className="h-[300px] border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Código</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.results.map((r, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{r.userName}</TableCell>
                      <TableCell>{r.userEmail}</TableCell>
                      <TableCell>
                        {r.code ? (
                          <code className="text-xs bg-muted px-2 py-1 rounded">{r.code}</code>
                        ) : '-'}
                      </TableCell>
                      <TableCell>
                        {r.error ? (
                          <span className="text-red-600 text-xs">{r.error}</span>
                        ) : (
                          <span className="text-green-600 text-xs">✓ Gerado</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>

            <div className="flex justify-end pt-4">
              <Button onClick={handleClose}>
                Concluir
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
