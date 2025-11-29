import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, RefreshCw, AlertCircle, CheckCircle2, Clock, XCircle, ArrowLeft, Plus, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { BatchGenerateCodesDialog } from '@/components/users/BatchGenerateCodesDialog';
import { LoadingWithProgress } from '@/components/ui/loading-with-progress';
import { PAEEPagination } from '@/components/peis/PAEEPagination';

// ✅ SEGURANÇA: Interface atualizada para usar activation_codes_safe_list
interface ActivationCode {
  id: string;
  code_hash: string; // Hash SHA-256 do código
  status: 'used' | 'expired' | 'pending'; // Calculado automaticamente na view
  user_id: string;
  user_email: string | null;
  user_name: string | null;
  user_identifier: string | null;
  expires_at: string;
  used_at: string | null;
  created_at: string;
  created_by: string;
  created_by_name: string | null;
  creator_email: string | null;
}

const ManageActivationCodes: React.FC = () => {
  const [codes, setCodes] = useState<ActivationCode[]>([]);
  const [filteredCodes, setFilteredCodes] = useState<ActivationCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'used' | 'expired'>('all');
  const [showBatchDialog, setShowBatchDialog] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [sortBy, setSortBy] = useState<'user_name' | 'user_email' | 'status' | 'created_at' | 'expires_at'>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const navigate = useNavigate();

  const fetchCodes = async () => {
    try {
      setLoading(true);
      
      // ✅ SEGURANÇA: Usar view activation_codes_safe_list
      // - Códigos ofuscados (***-1234)
      // - Status calculado automaticamente
      // - Acesso controlado via WHERE embutido na view
      const { data, error } = await supabase
        .from('activation_codes_safe_list')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // TypeScript fix: mapear para o tipo correto
      const typedData = (data || []).map(item => ({
        ...item,
        status: item.status as 'used' | 'expired' | 'pending'
      }));
      setCodes(typedData);
      setFilteredCodes(typedData);
    } catch (error: any) {
      console.error('Erro ao buscar códigos:', error);
      toast.error('Erro ao carregar códigos de ativação');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCodes();
  }, []);

  useEffect(() => {
    let filtered = codes;

    // Filtro por busca
    if (search) {
      filtered = filtered.filter(code =>
        code.user_email?.toLowerCase().includes(search.toLowerCase()) ||
        code.user_name?.toLowerCase().includes(search.toLowerCase()) ||
        code.user_identifier?.toLowerCase().includes(search.toLowerCase())
      );
    }

    // ✅ SEGURANÇA: Status já vem calculado da view activation_codes_safe_list
    if (statusFilter !== 'all') {
      filtered = filtered.filter(code => code.status === statusFilter);
    }

    // Ordenação
    filtered.sort((a, b) => {
      let compareA: any = a[sortBy];
      let compareB: any = b[sortBy];

      // Tratamento especial para datas
      if (sortBy === 'created_at' || sortBy === 'expires_at') {
        compareA = new Date(compareA).getTime();
        compareB = new Date(compareB).getTime();
      }

      // Tratamento para valores null/undefined
      if (compareA == null && compareB == null) return 0;
      if (compareA == null) return 1;
      if (compareB == null) return -1;

      if (sortOrder === 'asc') {
        return compareA > compareB ? 1 : compareA < compareB ? -1 : 0;
      } else {
        return compareA < compareB ? 1 : compareA > compareB ? -1 : 0;
      }
    });

    setFilteredCodes(filtered);
    setCurrentPage(1); // Reset para primeira página ao filtrar
  }, [search, statusFilter, codes, sortBy, sortOrder]);

  const getStatusBadge = (code: ActivationCode) => {
    if (code.used_at) {
      return <Badge variant="default" className="bg-green-500"><CheckCircle2 className="w-3 h-3 mr-1" />Usado</Badge>;
    }
    
    const now = new Date();
    const expiresAt = new Date(code.expires_at);
    
    if (expiresAt <= now) {
      return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Expirado</Badge>;
    }
    
    return <Badge variant="outline"><Clock className="w-3 h-3 mr-1" />Pendente</Badge>;
  };

  const handleSort = (column: typeof sortBy) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const getSortIcon = (column: typeof sortBy) => {
    if (sortBy !== column) return <ArrowUpDown className="h-4 w-4 ml-1" />;
    return sortOrder === 'asc' ? <ArrowUp className="h-4 w-4 ml-1" /> : <ArrowDown className="h-4 w-4 ml-1" />;
  };

  // ✅ SEGURANÇA: Status já vem calculado da view
  const stats = {
    total: codes.length,
    pending: codes.filter(c => c.status === 'pending').length,
    used: codes.filter(c => c.status === 'used').length,
    expired: codes.filter(c => c.status === 'expired').length,
  };

  // Paginação
  const totalPages = Math.ceil(filteredCodes.length / pageSize);
  const paginatedCodes = filteredCodes.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  if (loading) {
    return <LoadingWithProgress message="Carregando códigos de ativação" />;
  }

  return (
    <MainLayout>
      <div className="container mx-auto p-6 space-y-6">
        <div className="space-y-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/usuarios')}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para Usuários
          </Button>
          
          <div>
            <h1 className="text-3xl font-bold">Gerenciar Códigos de Ativação</h1>
            <p className="text-muted-foreground mt-2">
              Visualize e gerencie os códigos de ativação gerados para novos usuários
            </p>
          </div>
        </div>

      {/* Cards de estatísticas */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pendentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.pending}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Usados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.used}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Expirados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.expired}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filtros e ações */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div className="flex-1 flex gap-2">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por email ou nome..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              
              <div className="flex gap-2">
                <Button
                  variant={statusFilter === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('all')}
                >
                  Todos
                </Button>
                <Button
                  variant={statusFilter === 'pending' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('pending')}
                >
                  Pendentes
                </Button>
                <Button
                  variant={statusFilter === 'used' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('used')}
                >
                  Usados
                </Button>
                <Button
                  variant={statusFilter === 'expired' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('expired')}
                >
                  Expirados
                </Button>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={fetchCodes}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Atualizar
              </Button>
              <Button 
                variant="default" 
                size="sm" 
                onClick={() => setShowBatchDialog(true)}
                className="bg-brasil-green hover:bg-brasil-green/90"
              >
                <Plus className="w-4 h-4 mr-2" />
                Gerar Códigos em Lote
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredCodes.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <AlertCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>Nenhum código encontrado</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead 
                      className="cursor-pointer hover:bg-muted/50" 
                      onClick={() => handleSort('user_name')}
                    >
                      <div className="flex items-center">
                        Usuário
                        {getSortIcon('user_name')}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-muted/50" 
                      onClick={() => handleSort('user_email')}
                    >
                      <div className="flex items-center">
                        Email
                        {getSortIcon('user_email')}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-muted/50" 
                      onClick={() => handleSort('status')}
                    >
                      <div className="flex items-center">
                        Status
                        {getSortIcon('status')}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-muted/50" 
                      onClick={() => handleSort('created_at')}
                    >
                      <div className="flex items-center">
                        Criado em
                        {getSortIcon('created_at')}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-muted/50" 
                      onClick={() => handleSort('expires_at')}
                    >
                      <div className="flex items-center">
                        Expira em
                        {getSortIcon('expires_at')}
                      </div>
                    </TableHead>
                    <TableHead>Usado em</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedCodes.map((code) => (
                    <TableRow key={code.id}>
                      <TableCell>{code.user_name}</TableCell>
                      <TableCell>{code.user_email}</TableCell>
                      <TableCell>{getStatusBadge(code)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {format(new Date(code.created_at), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {format(new Date(code.expires_at), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {code.used_at ? format(new Date(code.used_at), 'dd/MM/yyyy HH:mm', { locale: ptBR }) : '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              
              <PAEEPagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalCount={filteredCodes.length}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
                onPageSizeChange={setPageSize}
              />
            </div>
          )}
        </CardContent>
      </Card>

      <BatchGenerateCodesDialog
        open={showBatchDialog}
        onOpenChange={setShowBatchDialog}
        onSuccess={fetchCodes}
      />
    </div>
    </MainLayout>
  );
};

export default ManageActivationCodes;
