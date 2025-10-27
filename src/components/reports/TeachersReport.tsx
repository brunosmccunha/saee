import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Users, Download } from 'lucide-react';
import { useReports } from '@/hooks/useReports';

export function TeachersReport() {
  const [teachers, setTeachers] = useState<any[]>([]);
  const { fetchTeachersReport, loading } = useReports();

  useEffect(() => {
    loadTeachers();
  }, []);

  const loadTeachers = async () => {
    const data = await fetchTeachersReport();
    if (data) {
      setTeachers(data);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Relatório de Docentes
        </CardTitle>
        <CardDescription>
          Estatísticas de PEAs por docente
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button 
          onClick={loadTeachers} 
          disabled={loading}
          variant="outline"
          className="w-full"
        >
          <Download className="h-4 w-4 mr-2" />
          {loading ? 'Atualizando...' : 'Atualizar Dados'}
        </Button>

        {teachers.length > 0 ? (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Docente</TableHead>
                  <TableHead>Matrícula</TableHead>
                  <TableHead className="text-center">Total PEAs</TableHead>
                  <TableHead className="text-center">Finalizados</TableHead>
                  <TableHead className="text-center">Em Elaboração</TableHead>
                  <TableHead className="text-center">Em Revisão</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teachers.map((teacher) => (
                  <TableRow key={teacher.id}>
                    <TableCell className="font-medium">{teacher.name}</TableCell>
                    <TableCell>{teacher.identifier}</TableCell>
                    <TableCell className="text-center">{teacher.totalPeas}</TableCell>
                    <TableCell className="text-center">{teacher.peasFinalizados}</TableCell>
                    <TableCell className="text-center">{teacher.peasEmElaboracao}</TableCell>
                    <TableCell className="text-center">{teacher.peasEmRevisao}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-8">
            Nenhum docente encontrado
          </p>
        )}
      </CardContent>
    </Card>
  );
}
