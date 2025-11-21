import { useEffect, useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { usePermissionsAuditReport, UserPermissionAudit } from '@/hooks/usePermissionsAuditReport';
import { PermissionAuditRow } from '@/components/audit/PermissionAuditRow';
import { PermissionAuditDetails } from '@/components/audit/PermissionAuditDetails';
import { Download, FileJson, RefreshCw, Search, AlertTriangle, Users, CheckCircle2, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

export default function PermissionsAuditReport() {
  const {
    report,
    loading,
    syncing,
    fetchFullReport,
    syncUserCache,
    exportToCSV,
    exportToJSON
  } = usePermissionsAuditReport();

  const [searchTerm, setSearchTerm] = useState('');
  const [showOnlyInconsistencies, setShowOnlyInconsistencies] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserPermissionAudit | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    fetchFullReport();
  }, []);

  const filteredReport = report.filter(user => {
    const matchesSearch = 
      user.user_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.user_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesInconsistencyFilter = 
      !showOnlyInconsistencies || user.has_cache_inconsistency;
    
    return matchesSearch && matchesInconsistencyFilter;
  });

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
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Auditoria de Permissões</h1>
            <p className="text-muted-foreground">
              Análise detalhada de grupos, perfis e cache de permissões por usuário
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => fetchFullReport()}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Atualizar
            </Button>
            <Button
              variant="outline"
              onClick={exportToCSV}
              disabled={report.length === 0}
            >
              <Download className="h-4 w-4 mr-2" />
              CSV
            </Button>
            <Button
              variant="outline"
              onClick={exportToJSON}
              disabled={report.length === 0}
            >
              <FileJson className="h-4 w-4 mr-2" />
              JSON
            </Button>
          </div>
        </div>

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
            <CardTitle>Relatório Completo</CardTitle>
            <CardDescription>
              {filteredReport.length} de {report.length} usuário(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Usuário</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Grupos</TableHead>
                    <TableHead>Perfis</TableHead>
                    <TableHead>Roles</TableHead>
                    <TableHead>
                      <div className="flex items-center gap-2">
                        <span>Admin Flags</span>
                        <div className="flex gap-1 text-xs text-muted-foreground">
                          <span title="Sistema">S</span>
                          <span title="CLAI">C</span>
                          <span title="Grupo">G</span>
                        </div>
                      </div>
                    </TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Ações</TableHead>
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
                  ) : filteredReport.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        <p className="text-muted-foreground">Nenhum usuário encontrado</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredReport.map((user) => (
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
    </MainLayout>
  );
}
