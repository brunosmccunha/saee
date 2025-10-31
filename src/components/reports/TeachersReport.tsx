import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, Download, Search, ArrowUpDown } from 'lucide-react';
import { useReports } from '@/hooks/useReports';

export function TeachersReport() {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [filteredTeachers, setFilteredTeachers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState<'name' | 'totalPeas'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const itemsPerPage = 10;
  const { fetchTeachersReport, loading } = useReports();

  useEffect(() => {
    loadTeachers();
  }, []);

  const loadTeachers = async () => {
    const data = await fetchTeachersReport();
    if (data) {
      setTeachers(data);
      setFilteredTeachers(data);
    }
  };

  useEffect(() => {
    let result = [...teachers];
    
    // Filtrar por busca
    if (searchTerm) {
      result = result.filter(t => 
        t.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.identifier?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Ordenar
    result.sort((a, b) => {
      const aValue = sortField === 'name' ? a.name : a.totalPeas;
      const bValue = sortField === 'name' ? b.name : b.totalPeas;
      
      if (sortField === 'name') {
        return sortOrder === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      } else {
        return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
      }
    });
    
    setFilteredTeachers(result);
    setCurrentPage(1);
  }, [searchTerm, sortField, sortOrder, teachers]);

  const totalPages = Math.ceil(filteredTeachers.length / itemsPerPage);
  const paginatedTeachers = filteredTeachers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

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
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar docente ou matrícula..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={sortField} onValueChange={(v: 'name' | 'totalPeas') => setSortField(v)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Nome</SelectItem>
              <SelectItem value="totalPeas">Total PEAs</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
          >
            <ArrowUpDown className="h-4 w-4" />
          </Button>
          <Button 
            onClick={loadTeachers} 
            disabled={loading}
            variant="outline"
          >
            <Download className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
        </div>

        {filteredTeachers.length > 0 ? (
          <>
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
                  {paginatedTeachers.map((teacher) => (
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
            
            {totalPages > 1 && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Mostrando {((currentPage - 1) * itemsPerPage) + 1} a {Math.min(currentPage * itemsPerPage, filteredTeachers.length)} de {filteredTeachers.length} docentes
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    Anterior
                  </Button>
                  <span className="flex items-center px-3 text-sm">
                    Página {currentPage} de {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Próxima
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : (
          <p className="text-center text-muted-foreground py-8">
            {searchTerm ? 'Nenhum docente encontrado com esse critério' : 'Nenhum docente encontrado'}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
