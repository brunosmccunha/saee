
import React, { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Eye, Pencil, Plus, Search } from 'lucide-react';

// Dados simulados
const peiData = [
  { id: '1', studentName: 'João Silva', matriculation: '20210001', course: 'Engenharia Civil', status: 'Ativo', updatedAt: '15/03/2023' },
  { id: '2', studentName: 'Maria Santos', matriculation: '20210015', course: 'Ciência da Computação', status: 'Ativo', updatedAt: '22/04/2023' },
  { id: '3', studentName: 'Pedro Oliveira', matriculation: '20210022', course: 'Medicina', status: 'Em revisão', updatedAt: '10/05/2023' },
  { id: '4', studentName: 'Ana Costa', matriculation: '20210037', course: 'Psicologia', status: 'Ativo', updatedAt: '05/06/2023' },
  { id: '5', studentName: 'Lucas Ferreira', matriculation: '20210043', course: 'Administração', status: 'Inativo', updatedAt: '18/03/2023' },
];

const courseOptions = [
  { value: 'all', label: 'Todos' },
  { value: 'engenharia-civil', label: 'Engenharia Civil' },
  { value: 'ciencia-da-computacao', label: 'Ciência da Computação' },
  { value: 'medicina', label: 'Medicina' },
  { value: 'psicologia', label: 'Psicologia' },
  { value: 'administracao', label: 'Administração' },
];

const PEIs: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [isNewPEIDialogOpen, setIsNewPEIDialogOpen] = useState(false);
  const [newPEIMatriculation, setNewPEIMatriculation] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const { toast } = useToast();

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleCourseFilter = (value: string) => {
    setSelectedCourse(value);
  };

  const handleNewPEISubmit = () => {
    if (!newPEIMatriculation) {
      toast({
        variant: "destructive",
        title: "Campo obrigatório",
        description: "Por favor, insira a matrícula do estudante.",
      });
      return;
    }

    setIsValidating(true);

    // Simulação de validação de matrícula
    setTimeout(() => {
      setIsValidating(false);
      
      // Simulando uma matrícula válida - em um cenário real, isso seria uma validação no backend
      if (newPEIMatriculation === '20210050') {
        toast({
          title: "Matrícula válida",
          description: "Redirecionando para o formulário de PEI...",
        });
        setIsNewPEIDialogOpen(false);
        // Em um cenário real, redirecionaríamos para o formulário de criação do PEI
      } else {
        toast({
          variant: "destructive",
          title: "Matrícula inválida",
          description: "A matrícula informada não foi encontrada ou o estudante não pertence ao seu grupo.",
        });
      }
    }, 1000);
  };

  // Filtragem dos dados
  const filteredData = peiData.filter(pei => {
    const matchesSearch = 
      pei.studentName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      pei.matriculation.includes(searchTerm);
    
    const matchesCourse = selectedCourse === 'all' || 
      pei.course.toLowerCase() === courseOptions.find(c => c.value === selectedCourse)?.label.toLowerCase();
    
    return matchesSearch && matchesCourse;
  });

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Planos Educacionais Individualizados</h1>
            <p className="text-muted-foreground">
              Gerencie os PEIs dos estudantes.
            </p>
          </div>
          <Button 
            onClick={() => setIsNewPEIDialogOpen(true)} 
            className="bg-brasil-green hover:bg-brasil-green/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Adicionar PEI
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-500 h-4 w-4" />
            <Input
              placeholder="Buscar por nome ou matrícula"
              value={searchTerm}
              onChange={handleSearch}
              className="pl-8"
            />
          </div>
          
          <Select value={selectedCourse} onValueChange={handleCourseFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Filtrar por curso" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {courseOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome do Estudante</TableHead>
                <TableHead>Matrícula</TableHead>
                <TableHead className="hidden md:table-cell">Curso</TableHead>
                <TableHead className="hidden md:table-cell">Status</TableHead>
                <TableHead className="hidden md:table-cell">Atualizado em</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length > 0 ? (
                filteredData.map(pei => (
                  <TableRow key={pei.id}>
                    <TableCell className="font-medium">{pei.studentName}</TableCell>
                    <TableCell>{pei.matriculation}</TableCell>
                    <TableCell className="hidden md:table-cell">{pei.course}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        pei.status === 'Ativo' ? 'bg-green-100 text-green-800' :
                        pei.status === 'Em revisão' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {pei.status}
                      </span>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{pei.updatedAt}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="icon">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="icon">
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Nenhum PEI encontrado com os critérios de busca.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={isNewPEIDialogOpen} onOpenChange={setIsNewPEIDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar Novo PEI</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="matriculation">Matrícula do Estudante</Label>
              <Input
                id="matriculation"
                type="text"
                placeholder="Digite a matrícula do estudante"
                value={newPEIMatriculation}
                onChange={(e) => setNewPEIMatriculation(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                A matrícula deve ser de um estudante cadastrado no sistema e do mesmo grupo.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsNewPEIDialogOpen(false)}
              disabled={isValidating}
            >
              Cancelar
            </Button>
            <Button 
              className="bg-brasil-green hover:bg-brasil-green/90"
              onClick={handleNewPEISubmit}
              disabled={isValidating}
            >
              {isValidating ? "Verificando..." : "Continuar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
};

export default PEIs;
