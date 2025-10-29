import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationEllipsis } from '@/components/ui/pagination';
import { History, Filter, RefreshCw, Copy, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuditLogs, type AuditLog } from '@/hooks/useAuditLogs';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function AuditLogViewer() {
  const { 
    logs, 
    loading, 
    page, 
    pageSize, 
    totalPages, 
    totalRecords,
    fetchLogs,
    nextPage,
    previousPage,
    goToPage,
    changePageSize
  } = useAuditLogs();
  const { toast } = useToast();
  const [tableName, setTableName] = useState<string>('');
  const [action, setAction] = useState<string>('');
  const [userEmail, setUserEmail] = useState<string>('');
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [copiedField, setCopiedField] = useState<'old' | 'new' | null>(null);

  const handleFilter = () => {
    fetchLogs({
      table_name: tableName || undefined,
      action: action || undefined,
      user_email: userEmail || undefined
    });
  };

  const handleClearFilters = () => {
    setTableName('');
    setAction('');
    setUserEmail('');
    fetchLogs();
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'INSERT': return 'default';
      case 'UPDATE': return 'secondary';
      case 'DELETE': return 'destructive';
      default: return 'outline';
    }
  };

  const getTableLabel = (tableName: string) => {
    const labels: Record<string, string> = {
      'paees': 'PAEE',
      'peis': 'PEI',
      'peas': 'PEA',
      'rais': 'RAI',
      'users': 'Usuários',
      'courses': 'Cursos',
      'disciplines': 'Disciplinas',
      'user_bonds': 'Vínculos',
      'pei_disciplines': 'PEI Disciplinas',
      'paee_modules': 'Módulos PAEE',
      'pei_modules': 'Módulos PEI',
      'pea_modules': 'Módulos PEA',
      'rai_modules': 'Módulos RAI'
    };
    return labels[tableName] || tableName;
  };

  const handleViewJson = (log: AuditLog) => {
    setSelectedLog(log);
    setIsDialogOpen(true);
  };

  const handleCopyJson = (data: any, field: 'old' | 'new') => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopiedField(field);
    toast({
      title: "JSON copiado",
      description: "Os dados foram copiados para a área de transferência"
    });
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Histórico de Auditoria
          </CardTitle>
          <CardDescription>
            Registro completo de alterações no sistema
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Select value={tableName} onValueChange={setTableName}>
              <SelectTrigger>
                <SelectValue placeholder="Filtrar por tabela..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="paees">PAEE</SelectItem>
                <SelectItem value="peis">PEI</SelectItem>
                <SelectItem value="peas">PEA</SelectItem>
                <SelectItem value="rais">RAI</SelectItem>
                <SelectItem value="users">Usuários</SelectItem>
                <SelectItem value="courses">Cursos</SelectItem>
                <SelectItem value="disciplines">Disciplinas</SelectItem>
              </SelectContent>
            </Select>

            <Select value={action} onValueChange={setAction}>
              <SelectTrigger>
                <SelectValue placeholder="Filtrar por ação..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="INSERT">Criação</SelectItem>
                <SelectItem value="UPDATE">Atualização</SelectItem>
                <SelectItem value="DELETE">Exclusão</SelectItem>
              </SelectContent>
            </Select>

            <Input
              placeholder="Email do usuário..."
              value={userEmail}
              onChange={(e) => setUserEmail(e.target.value)}
            />

            <div className="flex gap-2">
              <Button onClick={handleFilter} disabled={loading} className="flex-1">
                <Filter className="h-4 w-4 mr-2" />
                Filtrar
              </Button>
              <Button onClick={handleClearFilters} variant="outline" disabled={loading}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <ScrollArea className="h-[600px]">
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data/Hora</TableHead>
                    <TableHead>Tabela</TableHead>
                    <TableHead>Ação</TableHead>
                    <TableHead>Usuário</TableHead>
                    <TableHead>Detalhes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                        {loading ? 'Carregando logs...' : 'Nenhum registro de auditoria encontrado'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    logs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="font-mono text-xs">
                          {format(new Date(log.created_at), "dd/MM/yyyy HH:mm:ss", { locale: ptBR })}
                        </TableCell>
                        <TableCell>{getTableLabel(log.table_name)}</TableCell>
                        <TableCell>
                          <Badge variant={getActionColor(log.action)}>
                            {log.action === 'INSERT' ? 'Criação' : 
                             log.action === 'UPDATE' ? 'Atualização' : 'Exclusão'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          {log.user_email || 'Sistema'}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewJson(log)}
                          >
                            Ver JSON
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </ScrollArea>

          {/* Paginação */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t pt-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Label htmlFor="pageSize" className="text-sm whitespace-nowrap">Registros por página:</Label>
                <Select value={pageSize.toString()} onValueChange={(v) => changePageSize(parseInt(v))}>
                  <SelectTrigger id="pageSize" className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                    <SelectItem value="200">200</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <p className="text-sm text-muted-foreground">
                Mostrando {totalRecords === 0 ? 0 : Math.min((page - 1) * pageSize + 1, totalRecords)}-{Math.min(page * pageSize, totalRecords)} de {totalRecords} registros
              </p>
            </div>

            {totalPages > 1 && (
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={previousPage}
                      disabled={page === 1}
                      className="gap-1"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Anterior
                    </Button>
                  </PaginationItem>

                  {page > 2 && (
                    <PaginationItem>
                      <PaginationLink onClick={() => goToPage(1)} isActive={page === 1}>
                        1
                      </PaginationLink>
                    </PaginationItem>
                  )}

                  {page > 3 && (
                    <PaginationItem>
                      <PaginationEllipsis />
                    </PaginationItem>
                  )}

                  {page > 1 && (
                    <PaginationItem>
                      <PaginationLink onClick={() => goToPage(page - 1)}>
                        {page - 1}
                      </PaginationLink>
                    </PaginationItem>
                  )}

                  <PaginationItem>
                    <PaginationLink isActive>
                      {page}
                    </PaginationLink>
                  </PaginationItem>

                  {page < totalPages && (
                    <PaginationItem>
                      <PaginationLink onClick={() => goToPage(page + 1)}>
                        {page + 1}
                      </PaginationLink>
                    </PaginationItem>
                  )}

                  {page < totalPages - 2 && (
                    <PaginationItem>
                      <PaginationEllipsis />
                    </PaginationItem>
                  )}

                  {page < totalPages - 1 && (
                    <PaginationItem>
                      <PaginationLink onClick={() => goToPage(totalPages)} isActive={page === totalPages}>
                        {totalPages}
                      </PaginationLink>
                    </PaginationItem>
                  )}

                  <PaginationItem>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={nextPage}
                      disabled={page === totalPages}
                      className="gap-1"
                    >
                      Próxima
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>
              Detalhes da Auditoria - {selectedLog && getTableLabel(selectedLog.table_name)}
            </DialogTitle>
            <DialogDescription>
              {selectedLog && (
                <>
                  {selectedLog.action === 'INSERT' ? 'Criação' : 
                   selectedLog.action === 'UPDATE' ? 'Atualização' : 'Exclusão'} · {' '}
                  {format(new Date(selectedLog.created_at), "dd/MM/yyyy 'às' HH:mm:ss", { locale: ptBR })} · {' '}
                  {selectedLog.user_email || 'Sistema'}
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="new" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="new">Dados Novos</TabsTrigger>
              <TabsTrigger value="old">Dados Anteriores</TabsTrigger>
            </TabsList>

            <TabsContent value="new" className="space-y-2">
              <div className="flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => selectedLog?.new_data && handleCopyJson(selectedLog.new_data, 'new')}
                  disabled={!selectedLog?.new_data}
                >
                  {copiedField === 'new' ? (
                    <><Check className="h-4 w-4 mr-2" /> Copiado</>
                  ) : (
                    <><Copy className="h-4 w-4 mr-2" /> Copiar JSON</>
                  )}
                </Button>
              </div>
              <ScrollArea className="h-[400px] w-full rounded-md border">
                <pre className="p-4 text-sm">
                  {selectedLog?.new_data 
                    ? JSON.stringify(selectedLog.new_data, null, 2)
                    : 'Nenhum dado novo disponível'}
                </pre>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="old" className="space-y-2">
              <div className="flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => selectedLog?.old_data && handleCopyJson(selectedLog.old_data, 'old')}
                  disabled={!selectedLog?.old_data}
                >
                  {copiedField === 'old' ? (
                    <><Check className="h-4 w-4 mr-2" /> Copiado</>
                  ) : (
                    <><Copy className="h-4 w-4 mr-2" /> Copiar JSON</>
                  )}
                </Button>
              </div>
              <ScrollArea className="h-[400px] w-full rounded-md border">
                <pre className="p-4 text-sm">
                  {selectedLog?.old_data 
                    ? JSON.stringify(selectedLog.old_data, null, 2)
                    : 'Nenhum dado anterior disponível (registro foi criado)'}
                </pre>
              </ScrollArea>
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
