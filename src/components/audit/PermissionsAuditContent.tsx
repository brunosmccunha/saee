import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { usePermissionsAuditReport, UserPermissionAudit } from '@/hooks/usePermissionsAuditReport';
import { PermissionAuditRow } from '@/components/audit/PermissionAuditRow';
import { PermissionAuditDetails } from '@/components/audit/PermissionAuditDetails';
import { Download, FileJson, RefreshCw, Search, AlertTriangle, Users, CheckCircle2, XCircle, ArrowUpDown, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type SortField = 'name' | 'email' | 'type' | 'status';
type SortDirection = 'asc' | 'desc';

/**
 * Conteúdo compartilhado da Auditoria de Permissões
 * Usado em PermissionsAuditReport (com MainLayout) e AuditCenter (sem MainLayout)
 */
export function PermissionsAuditContent() {
  const {
    report,
    loading,
    syncing,
    errorMessage,
    fetchFullReport,
    syncUserCache,
    syncAllMissingCaches,
    exportToCSV,
    exportToJSON
  } = usePermissionsAuditReport();

  const [searchTerm, setSearchTerm] = useState('');
  const [showOnlyInconsistencies, setShowOnlyInconsistencies] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserPermissionAudit | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  
  // Paginação
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  // Ordenação
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  useEffect(() => {
    fetchFullReport();
  }, []);

  // Resetar para primeira página quando filtros mudarem
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, showOnlyInconsistencies]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const filteredReport = report.filter(user => {
    const matchesSearch = 
      user.user_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.user_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesInconsistencyFilter = 
      !showOnlyInconsistencies || user.has_cache_inconsistency;
    
    return matchesSearch && matchesInconsistencyFilter;
  });

  // Ordenar dados
  const sortedReport = [...filteredReport].sort((a, b) => {
    let compareA: string | number = '';
    let compareB: string | number = '';
    
    switch (sortField) {
      case 'name':
        compareA = a.user_name.toLowerCase();
        compareB = b.user_name.toLowerCase();
        break;
      case 'email':
        compareA = a.user_email.toLowerCase();
        compareB = b.user_email.toLowerCase();
        break;
      case 'type':
        compareA = a.user_type.toLowerCase();
        compareB = b.user_type.toLowerCase();
        break;
      case 'status':
        compareA = a.has_cache_inconsistency ? 1 : 0;
        compareB = b.has_cache_inconsistency ? 1 : 0;
        break;
    }
    
    if (compareA < compareB) return sortDirection === 'asc' ? -1 : 1;
    if (compareA > compareB) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  // Paginar dados
  const totalPages = Math.ceil(sortedReport.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedReport = sortedReport.slice(startIndex, endIndex);

  const stats = {
    total: report.length,
    withInconsistencies: report.filter(u => u.has_cache_inconsistency).length,
    missingCache: report.filter(u => u.missing_cache_entry).length,
    healthy: report.filter(u => !u.has_cache_inconsistency).length
  };

  const handleViewDetails = (user: UserPermissionAudit) => {
    setSelectedUser(user);
    setDetailsOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Auditoria de Permissões - Todos os Usuários</h2>
          <p className="text-muted-foreground">
            Análise completa de grupos, perfis e cache de permissões de <strong>todos os usuários</strong> do sistema
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchFullReport()}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={syncAllMissingCaches}
            disabled={syncing || stats.missingCache === 0}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${syncing ? 'animate-spin' : ''}`} />
            Sincronizar usuários sem cache
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={exportToCSV}
            disabled={loading || report.length === 0}
          >
            <Download className="h-4 w-4 mr-2" />
            CSV
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={exportToJSON}
            disabled={loading || report.length === 0}
          >
            <FileJson className="h-4 w-4 mr-2" />
            JSON
          </Button>
        </div>
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Erro ao carregar relatório</AlertTitle>
          <AlertDescription>
            {errorMessage}
          </AlertDescription>
        </Alert>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4" />
              Total de Usuários
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              Saudáveis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">{stats.healthy}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Com Inconsistências
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-500">{stats.withInconsistencies}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <XCircle className="h-4 w-4 text-destructive" />
              Sem Cache
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{stats.missingCache}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="inconsistencies"
                checked={showOnlyInconsistencies}
                onCheckedChange={setShowOnlyInconsistencies}
              />
              <Label htmlFor="inconsistencies">Apenas inconsistências</Label>
            </div>
          </div>

          {showOnlyInconsistencies && stats.withInconsistencies > 0 && (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              <span className="text-sm">
                Mostrando {stats.withInconsistencies} usuário(s) com inconsistências
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Relatório Completo</CardTitle>
              <CardDescription>
                Mostrando {startIndex + 1}-{Math.min(endIndex, sortedReport.length)} de {sortedReport.length} usuário(s)
                {sortedReport.length !== report.length && ` (filtrado de ${report.length} total)`}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Label className="text-sm text-muted-foreground">Itens por página:</Label>
              <Select
                value={itemsPerPage.toString()}
                onValueChange={(value) => {
                  setItemsPerPage(Number(value));
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table className="w-full table-auto">
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[180px]">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2 hover:bg-transparent"
                      onClick={() => handleSort('name')}
                    >
                      <span>Usuário</span>
                      {sortField === 'name' && (
                        <ArrowUpDown className={`ml-1 h-3 w-3 ${sortDirection === 'desc' ? 'rotate-180' : ''}`} />
                      )}
                    </Button>
                  </TableHead>
                  <TableHead className="w-24">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2 hover:bg-transparent"
                      onClick={() => handleSort('type')}
                    >
                      <span>Tipo</span>
                      {sortField === 'type' && (
                        <ArrowUpDown className={`ml-1 h-3 w-3 ${sortDirection === 'desc' ? 'rotate-180' : ''}`} />
                      )}
                    </Button>
                  </TableHead>
                  <TableHead className="w-32">Grupos</TableHead>
                  <TableHead className="w-32">Perfis</TableHead>
                  <TableHead className="w-28">Roles</TableHead>
                  <TableHead className="w-32">
                    <div className="flex items-center gap-2">
                      <span className="text-xs">Admin</span>
                      <div className="flex gap-1 text-xs text-muted-foreground">
                        <span title="Sistema">S</span>
                        <span title="CLAI">C</span>
                        <span title="Grupo">G</span>
                      </div>
                    </div>
                  </TableHead>
                  <TableHead className="w-28">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2 hover:bg-transparent"
                      onClick={() => handleSort('status')}
                    >
                      <span>Status</span>
                      {sortField === 'status' && (
                        <ArrowUpDown className={`ml-1 h-3 w-3 ${sortDirection === 'desc' ? 'rotate-180' : ''}`} />
                      )}
                    </Button>
                  </TableHead>
                  <TableHead className="w-24">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2" />
                      <p className="text-muted-foreground">Carregando relatório...</p>
                    </TableCell>
                  </TableRow>
                ) : errorMessage ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      <AlertTriangle className="h-6 w-6 text-destructive mx-auto mb-2" />
                      <p className="text-destructive font-medium">{errorMessage}</p>
                    </TableCell>
                  </TableRow>
                ) : sortedReport.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      <p className="text-muted-foreground">Nenhum usuário encontrado</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedReport.map((user) => (
                    <PermissionAuditRow
                      key={user.user_id}
                      user={user}
                      onViewDetails={handleViewDetails}
                      onSync={syncUserCache}
                      syncing={syncing}
                    />
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          
          {/* Paginação */}
          {sortedReport.length > 0 && totalPages > 1 && (
            <div className="flex items-center justify-between px-2 py-4">
              <div className="text-sm text-muted-foreground">
                Página {currentPage} de {totalPages}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                >
                  Primeira
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? "default" : "outline"}
                        size="icon"
                        className="w-8 h-8"
                        onClick={() => setCurrentPage(pageNum)}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                >
                  Última
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Details Sheet */}
      <PermissionAuditDetails
        user={selectedUser}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        onSync={syncUserCache}
        syncing={syncing}
      />
    </div>
  );
}
