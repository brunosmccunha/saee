import { csvCell } from '@/lib/csvSafe';
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { 
  AlertCircle, 
  Calendar as CalendarIcon, 
  Download, 
  ChevronDown, 
  ChevronUp,
  FileText,
  AlertTriangle
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useDisciplineRemovalLogs, DisciplineRemovalLog } from '@/hooks/useDisciplineRemovalLogs';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useUnifiedPermissions } from '@/hooks/useUnifiedPermissions';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Alert, AlertDescription } from '@/components/ui/alert';

export const DisciplineRemovalHistory: React.FC = () => {
  const { isAdministracaoGeral } = useUnifiedPermissions();
  const { user } = useAuth();
  
  const [filters, setFilters] = useState<{
    startDate?: Date;
    endDate?: Date;
    peiId?: string;
    disciplineId?: string;
    removedBy?: string;
  }>({});
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const { logs, loading, stats } = useDisciplineRemovalLogs(filters);
  
  // ✅ Verifica se é coordenador de algum curso
  const { data: isCoordenador } = useQuery({
    queryKey: ['is-coordinator', user?.id],
    queryFn: async () => {
      if (!user?.id) return false;
      const { data } = await supabase
        .from('courses')
        .select('id')
        .eq('coordenador_id', user.id)
        .limit(1);
      return !!data?.length;
    },
    enabled: !!user?.id
  });
  
  // ✅ Administração Geral ou Coordenadores podem ver
  const canView = isAdministracaoGeral || isCoordenador;

  const exportToCSV = () => {
    const headers = [
      'Data de Remoção',
      'Removido Por',
      'PEI (Ano/Semestre)',
      'Estudante',
      'Disciplina',
      'Tinha PEA',
      'Status PEA',
      'Professor PEA',
      'Tinha RAI',
      'Motivo'
    ];

    const rows = logs.map(log => [
      format(new Date(log.removed_at), 'dd/MM/yyyy HH:mm', { locale: ptBR }),
      log.remover_name,
      `${log.pei_school_year}/${log.pei_school_semester}`,
      log.student_name,
      log.discipline_name,
      log.had_pea ? 'Sim' : 'Não',
      log.pea_status || '-',
      log.pea_teacher_name || '-',
      log.had_rai ? 'Sim' : 'Não',
      log.removal_reason
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => csvCell(cell)).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `historico-remocoes-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
  };

  if (!canView) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Você não tem permissão para visualizar o histórico de remoções.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total de Remoções</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Com PEA</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.withPEA}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Com RAI</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.withRAI}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Último Mês</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.lastMonth}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
          <CardDescription>Refine a busca pelos logs de remoção</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Data Inicial */}
            <div className="space-y-2">
              <Label>Data Inicial</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !filters.startDate && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filters.startDate ? (
                      format(filters.startDate, 'PPP', { locale: ptBR })
                    ) : (
                      <span>Selecione...</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={filters.startDate}
                    onSelect={(date) => setFilters({ ...filters, startDate: date })}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Data Final */}
            <div className="space-y-2">
              <Label>Data Final</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !filters.endDate && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filters.endDate ? (
                      format(filters.endDate, 'PPP', { locale: ptBR })
                    ) : (
                      <span>Selecione...</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={filters.endDate}
                    onSelect={(date) => setFilters({ ...filters, endDate: date })}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Botões de Ação */}
            <div className="space-y-2">
              <Label>Ações</Label>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setFilters({})}
                  className="flex-1"
                >
                  Limpar
                </Button>
                <Button
                  onClick={exportToCSV}
                  disabled={logs.length === 0}
                  className="flex-1"
                >
                  <Download className="mr-2 h-4 w-4" />
                  CSV
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabela de Logs */}
      <Card>
        <CardHeader>
          <CardTitle>Histórico de Remoções</CardTitle>
          <CardDescription>
            Todas as disciplinas removidas de PEIs com seus detalhes
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">
              Carregando histórico...
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Nenhuma remoção encontrada</p>
            </div>
          ) : (
            <div className="space-y-2">
              {logs.map((log) => (
                <Collapsible
                  key={log.id}
                  open={expandedRow === log.id}
                  onOpenChange={(open) => setExpandedRow(open ? log.id : null)}
                >
                  <Card>
                    <CollapsibleTrigger asChild>
                      <div className="p-4 cursor-pointer hover:bg-muted/50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex-1 grid grid-cols-1 md:grid-cols-5 gap-4">
                            <div>
                              <p className="text-sm font-medium">
                                {format(new Date(log.removed_at), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                              </p>
                              <p className="text-xs text-muted-foreground">{log.remover_name}</p>
                            </div>
                            <div>
                              <p className="text-sm font-medium">{log.student_name}</p>
                              <p className="text-xs text-muted-foreground">
                                {log.pei_school_year}/{log.pei_school_semester}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm font-medium">{log.discipline_name}</p>
                            </div>
                            <div className="flex gap-2">
                              {log.had_pea && (
                                <Badge variant="secondary">
                                  PEA: {log.pea_status}
                                </Badge>
                              )}
                              {log.had_rai && (
                                <Badge variant="outline">RAI</Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {(log.had_pea || log.had_rai) && (
                                <AlertTriangle className="h-4 w-4 text-destructive" />
                              )}
                            </div>
                          </div>
                          <Button variant="ghost" size="sm">
                            {expandedRow === log.id ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="px-4 pb-4 pt-2 border-t space-y-4">
                        {/* Motivo */}
                        <div>
                          <Label className="text-xs text-muted-foreground">Motivo da Remoção</Label>
                          <p className="text-sm mt-1">{log.removal_reason}</p>
                        </div>

                        {/* Detalhes do PEA */}
                        {log.had_pea && (
                          <div className="bg-muted/50 p-3 rounded-lg">
                            <Label className="text-xs text-muted-foreground">Detalhes do PEA Removido</Label>
                            <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                              <div>
                                <span className="font-medium">Status:</span> {log.pea_status}
                              </div>
                              <div>
                                <span className="font-medium">Professor:</span> {log.pea_teacher_name}
                              </div>
                            </div>
                            {log.pea_data && (
                              <details className="mt-2">
                                <summary className="text-xs text-muted-foreground cursor-pointer">
                                  Ver snapshot completo do PEA
                                </summary>
                                <pre className="text-xs mt-2 p-2 bg-background rounded overflow-auto max-h-48">
                                  {JSON.stringify(log.pea_data, null, 2)}
                                </pre>
                              </details>
                            )}
                          </div>
                        )}

                        {/* Detalhes do RAI */}
                        {log.had_rai && (
                          <div className="bg-muted/50 p-3 rounded-lg">
                            <Label className="text-xs text-muted-foreground">Detalhes do RAI Removido</Label>
                            <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                              <div>
                                <span className="font-medium">Status:</span> {log.rai_status}
                              </div>
                            </div>
                            {log.rai_data && (
                              <details className="mt-2">
                                <summary className="text-xs text-muted-foreground cursor-pointer">
                                  Ver snapshot completo do RAI
                                </summary>
                                <pre className="text-xs mt-2 p-2 bg-background rounded overflow-auto max-h-48">
                                  {JSON.stringify(log.rai_data, null, 2)}
                                </pre>
                              </details>
                            )}
                          </div>
                        )}
                      </div>
                    </CollapsibleContent>
                  </Card>
                </Collapsible>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
