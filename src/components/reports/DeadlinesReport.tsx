import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Download } from 'lucide-react';
import { useReports } from '@/hooks/useReports';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function DeadlinesReport() {
  const [deadlines, setDeadlines] = useState<any[]>([]);
  const { fetchDeadlinesReport, loading } = useReports();

  useEffect(() => {
    loadDeadlines();
  }, []);

  const loadDeadlines = async () => {
    const data = await fetchDeadlinesReport();
    if (data) {
      setDeadlines(data);
    }
  };

  const getStatusColor = (diasAteVencimento: number) => {
    if (diasAteVencimento < 0) return 'destructive';
    if (diasAteVencimento <= 7) return 'default';
    return 'secondary';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          Relatório de Prazos
        </CardTitle>
        <CardDescription>
          Alertas de prazos pendentes e vencidos para PEAs e RAIs
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button 
          onClick={loadDeadlines} 
          disabled={loading}
          variant="outline"
          className="w-full"
        >
          <Download className="h-4 w-4 mr-2" />
          {loading ? 'Atualizando...' : 'Atualizar Dados'}
        </Button>

        {deadlines.length > 0 ? (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Responsável</TableHead>
                  <TableHead>Vencimento</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {deadlines.map((deadline) => (
                  <TableRow key={deadline.id}>
                    <TableCell className="font-medium">{deadline.tipo}</TableCell>
                    <TableCell>{deadline.responsavel?.name || 'Não atribuído'}</TableCell>
                    <TableCell>
                      {format(new Date(deadline.prazo_vencimento), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusColor(deadline.dias_ate_vencimento)}>
                        {deadline.dias_ate_vencimento < 0 
                          ? `Vencido há ${Math.abs(deadline.dias_ate_vencimento)} dias`
                          : deadline.dias_ate_vencimento === 0
                          ? 'Vence hoje'
                          : `${deadline.dias_ate_vencimento} dias`}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-8">
            Nenhum alerta de prazo encontrado
          </p>
        )}
      </CardContent>
    </Card>
  );
}
