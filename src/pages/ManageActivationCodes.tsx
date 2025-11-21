import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, Search, RefreshCw, AlertCircle, CheckCircle2, Clock, XCircle, ArrowLeft, Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { BatchGenerateCodesDialog } from '@/components/users/BatchGenerateCodesDialog';
import { LoadingWithProgress } from '@/components/ui/loading-with-progress';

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
        code.code_hash?.toLowerCase().includes(search.toLowerCase()) ||
        code.user_email?.toLowerCase().includes(search.toLowerCase()) ||
        code.user_name?.toLowerCase().includes(search.toLowerCase()) ||
        code.user_identifier?.toLowerCase().includes(search.toLowerCase())
      );
    }

    // ✅ SEGURANÇA: Status já vem calculado da view activation_codes_safe_list
    if (statusFilter !== 'all') {
      filtered = filtered.filter(code => code.status === statusFilter);
    }

    setFilteredCodes(filtered);
  }, [search, statusFilter, codes]);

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

  // ✅ SEGURANÇA: Exportar com hashes ofuscados (primeiros 8 chars)
  const exportToCSV = () => {
    const csvHeader = 'Código (Hash),Email,Nome,Identificador,Status,Criado em,Expira em,Usado em\n';
    const csvRows = filteredCodes.map(code => {
      const statusLabel = code.status === 'used' ? 'Usado' : 
                         code.status === 'expired' ? 'Expirado' : 'Pendente';
      const usedAt = code.used_at ? format(new Date(code.used_at), 'dd/MM/yyyy HH:mm', { locale: ptBR }) : '-';
      const hashPreview = code.code_hash ? `${code.code_hash.substring(0, 8)}...` : 'N/A';
      
      return `${hashPreview},"${code.user_email}","${code.user_name}","${code.user_identifier}",${statusLabel},${format(new Date(code.created_at), 'dd/MM/yyyy HH:mm', { locale: ptBR })},${format(new Date(code.expires_at), 'dd/MM/yyyy HH:mm', { locale: ptBR })},${usedAt}`;
    }).join('\n');

    const csvContent = csvHeader + csvRows;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `codigos-ativacao-${format(new Date(), 'yyyy-MM-dd-HHmm')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('CSV exportado com sucesso!');
  };

  // ✅ SEGURANÇA: Status já vem calculado da view
  const stats = {
    total: codes.length,
    pending: codes.filter(c => c.status === 'pending').length,
    used: codes.filter(c => c.status === 'used').length,
    expired: codes.filter(c => c.status === 'expired').length,
  };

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
                  placeholder="Buscar por código, email ou nome..."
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
              <Button variant="outline" size="sm" onClick={exportToCSV} disabled={filteredCodes.length === 0}>
                <Download className="w-4 h-4 mr-2" />
                Exportar CSV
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
                    <TableHead>Código</TableHead>
                    <TableHead>Usuário</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Criado em</TableHead>
                    <TableHead>Expira em</TableHead>
                    <TableHead>Usado em</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCodes.map((code) => (
                    <TableRow key={code.id}>
                      <TableCell className="font-mono text-xs">{code.code_hash ? `${code.code_hash.substring(0, 12)}...` : 'N/A'}</TableCell>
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
