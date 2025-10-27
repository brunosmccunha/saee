import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { History, Filter, RefreshCw } from 'lucide-react';
import { useAuditLogs } from '@/hooks/useAuditLogs';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function AuditLogViewer() {
  const { logs, loading, fetchLogs } = useAuditLogs();
  const [tableName, setTableName] = useState<string>('');
  const [action, setAction] = useState<string>('');
  const [userEmail, setUserEmail] = useState<string>('');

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
                            onClick={() => {
                              console.log('Old data:', log.old_data);
                              console.log('New data:', log.new_data);
                            }}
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
        </CardContent>
      </Card>
    </div>
  );
}
