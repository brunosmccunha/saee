
import React, { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  LineChart, 
  BarChart, 
  Line, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { FileDown, FileText, BarChart2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Mock data for reports
const mockStudentsData = [
  { id: 1, name: 'Ana Silva', grade: 'Ensino Médio - 2º Ano', progress: 85, status: 'Em andamento' },
  { id: 2, name: 'João Oliveira', grade: 'Ensino Médio - 1º Ano', progress: 72, status: 'Em andamento' },
  { id: 3, name: 'Maria Santos', grade: 'Ensino Fundamental - 9º Ano', progress: 93, status: 'Concluído' },
  { id: 4, name: 'Pedro Costa', grade: 'Ensino Médio - 3º Ano', progress: 68, status: 'Em andamento' },
  { id: 5, name: 'Lucas Mendes', grade: 'Ensino Fundamental - 8º Ano', progress: 90, status: 'Concluído' },
];

const progressData = [
  { month: 'Jan', progress: 65 },
  { month: 'Fev', progress: 68 },
  { month: 'Mar', progress: 72 },
  { month: 'Abr', progress: 75 },
  { month: 'Mai', progress: 79 },
  { month: 'Jun', progress: 83 },
  { month: 'Jul', progress: 87 },
  { month: 'Ago', progress: 90 },
];

const categoryData = [
  { name: 'Comunicação', value: 85 },
  { name: 'Cognição', value: 78 },
  { name: 'Socialização', value: 92 },
  { name: 'Autonomia', value: 74 },
  { name: 'Motricidade', value: 88 },
];

const Reports: React.FC = () => {
  const [reportType, setReportType] = useState('student-progress');
  const [timeframe, setTimeframe] = useState('semester');
  const [selectedExport, setSelectedExport] = useState<string[]>([]);
  const { toast } = useToast();

  const handleExport = (format: 'pdf' | 'excel') => {
    // In a real application, this would call an API to generate and download the report
    toast({
      title: `Exportação de ${format.toUpperCase()} iniciada`,
      description: `O relatório será baixado em alguns instantes.`,
    });

    // Simulate download delay
    setTimeout(() => {
      toast({
        title: `Relatório ${format.toUpperCase()} exportado`,
        description: `O relatório foi exportado com sucesso.`,
      });
    }, 2000);
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Relatórios</h1>
            <p className="text-muted-foreground">
              Visualize e exporte relatórios sobre o progresso dos estudantes e outras métricas.
            </p>
          </div>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              onClick={() => handleExport('pdf')}
              disabled={selectedExport.length === 0}
            >
              <FileText className="mr-2 h-4 w-4" />
              Exportar PDF
            </Button>
            <Button
              variant="outline"
              onClick={() => handleExport('excel')}
              disabled={selectedExport.length === 0}
            >
              <FileDown className="mr-2 h-4 w-4" />
              Exportar Excel
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Report Configuration */}
          <Card className="md:col-span-3">
            <CardHeader>
              <CardTitle>Configurações</CardTitle>
              <CardDescription>Configure os parâmetros do relatório</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="report-type">Tipo de Relatório</Label>
                <Select value={reportType} onValueChange={setReportType}>
                  <SelectTrigger id="report-type">
                    <SelectValue placeholder="Selecione o tipo de relatório" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student-progress">Progresso do Estudante</SelectItem>
                    <SelectItem value="pei-completion">Conclusão de PEIs</SelectItem>
                    <SelectItem value="demand-status">Status de Demandas</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="timeframe">Período</Label>
                <Select value={timeframe} onValueChange={setTimeframe}>
                  <SelectTrigger id="timeframe">
                    <SelectValue placeholder="Selecione o período" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="month">Último Mês</SelectItem>
                    <SelectItem value="semester">Semestre Atual</SelectItem>
                    <SelectItem value="year">Ano Letivo</SelectItem>
                    <SelectItem value="custom">Personalizado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Selecionar para Exportação</Label>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="export-data" 
                      checked={selectedExport.includes('data')}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedExport(prev => [...prev, 'data']);
                        } else {
                          setSelectedExport(prev => prev.filter(item => item !== 'data'));
                        }
                      }}
                    />
                    <Label htmlFor="export-data">Dados Tabulares</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="export-charts" 
                      checked={selectedExport.includes('charts')}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedExport(prev => [...prev, 'charts']);
                        } else {
                          setSelectedExport(prev => prev.filter(item => item !== 'charts'));
                        }
                      }}
                    />
                    <Label htmlFor="export-charts">Gráficos</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="export-summary" 
                      checked={selectedExport.includes('summary')}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedExport(prev => [...prev, 'summary']);
                        } else {
                          setSelectedExport(prev => prev.filter(item => item !== 'summary'));
                        }
                      }}
                    />
                    <Label htmlFor="export-summary">Resumo Executivo</Label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Report Content */}
          <Card className="md:col-span-9">
            <CardHeader>
              <CardTitle>Visualização do Relatório</CardTitle>
              <CardDescription>
                {reportType === 'student-progress' && 'Dados de progresso dos estudantes'}
                {reportType === 'pei-completion' && 'Status de conclusão dos PEIs'}
                {reportType === 'demand-status' && 'Status das demandas'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="table" className="space-y-4">
                <TabsList>
                  <TabsTrigger value="table">Tabela</TabsTrigger>
                  <TabsTrigger value="charts">Gráficos</TabsTrigger>
                </TabsList>
                
                <TabsContent value="table">
                  <div className="border rounded-md">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[50px]">ID</TableHead>
                          <TableHead>Nome do Estudante</TableHead>
                          <TableHead>Série/Turma</TableHead>
                          <TableHead>Progresso (%)</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {mockStudentsData.map((student) => (
                          <TableRow key={student.id}>
                            <TableCell>{student.id}</TableCell>
                            <TableCell className="font-medium">{student.name}</TableCell>
                            <TableCell>{student.grade}</TableCell>
                            <TableCell>{student.progress}%</TableCell>
                            <TableCell>
                              <span 
                                className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                                  student.status === 'Concluído' 
                                    ? 'bg-green-100 text-green-800' 
                                    : 'bg-yellow-100 text-yellow-800'
                                }`}
                              >
                                {student.status}
                              </span>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </TabsContent>
                
                <TabsContent value="charts">
                  <div className="space-y-8">
                    <div>
                      <h3 className="text-lg font-medium mb-4">Progresso Médio ao Longo do Tempo</h3>
                      <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={progressData}
                            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Line 
                              type="monotone" 
                              dataKey="progress" 
                              stroke="#0f8245" 
                              name="Progresso (%)"
                              strokeWidth={2}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-lg font-medium mb-4">Progresso por Categoria</h3>
                      <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={categoryData}
                            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar 
                              dataKey="value" 
                              fill="#0f8245" 
                              name="Pontuação (%)"
                              radius={[4, 4, 0, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
        
        {/* Report Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart2 className="mr-2 h-5 w-5" />
              Resumo Executivo
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-sm font-medium text-muted-foreground">Progresso Médio</p>
                    <p className="text-3xl font-bold text-brasil-green">81.6%</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-sm font-medium text-muted-foreground">PEIs Concluídos</p>
                    <p className="text-3xl font-bold text-brasil-green">12/25</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-sm font-medium text-muted-foreground">Crescimento Mensal</p>
                    <p className="text-3xl font-bold text-brasil-green">+4.2%</p>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div className="p-4 bg-gray-50 rounded-md">
              <h4 className="font-medium mb-2">Destaques do Relatório</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>Os estudantes apresentaram melhoria consistente nas habilidades de comunicação.</li>
                <li>O progresso em socialização está acima da média em todas as turmas.</li>
                <li>As áreas de autonomia e motricidade precisam de atenção adicional no próximo semestre.</li>
                <li>48% dos estudantes superaram as metas estabelecidas nos seus respectivos PEIs.</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
};

export default Reports;
