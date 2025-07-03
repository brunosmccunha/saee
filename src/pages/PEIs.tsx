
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
import { useToast } from '@/hooks/use-toast';
import { Eye, Pencil, Plus, Search, Trash } from 'lucide-react';
import { PEIForm, PEIFormData } from '@/components/peis/PEIForm';
import { PEIDetailsDialog } from '@/components/peis/PEIDetailsDialog';
import { DeletePEIDialog } from '@/components/peis/DeletePEIDialog';
import { useIsMobile } from '@/hooks/use-mobile';

interface PEI {
  id: string;
  studentName: string;
  matriculation: string;
  course: string;
  status: string;
  updatedAt: string;
  description?: string;
  objectives?: string;
  adaptations?: string;
  evaluationMethods?: string;
}

// Dados simulados expandidos
const initialPeiData: PEI[] = [
  { 
    id: '1', 
    studentName: 'João Silva', 
    matriculation: '20210001', 
    course: 'Engenharia Civil', 
    status: 'Ativo', 
    updatedAt: '15/03/2023',
    description: 'Estudante com deficiência visual parcial, necessita de adaptações para melhor aproveitamento das aulas.',
    objectives: 'Desenvolver habilidades de cálculo estrutural e compreensão de projetos arquitetônicos.',
    adaptations: 'Material em braile, software de leitura de tela, tempo adicional para provas.',
    evaluationMethods: 'Provas orais complementares, projetos práticos com apoio tecnológico.'
  },
  { 
    id: '2', 
    studentName: 'Maria Santos', 
    matriculation: '20210015', 
    course: 'Ciência da Computação', 
    status: 'Ativo', 
    updatedAt: '22/04/2023',
    description: 'Estudante com TDAH, apresenta dificuldades de concentração em aulas longas.',
    objectives: 'Melhorar foco e produtividade em programação e resolução de problemas.',
    adaptations: 'Pausas regulares, ambiente com menos distrações, divisão de tarefas em etapas menores.',
    evaluationMethods: 'Avaliações fragmentadas, projetos práticos, apresentações orais.'
  },
  { 
    id: '3', 
    studentName: 'Pedro Oliveira', 
    matriculation: '20210022', 
    course: 'Medicina', 
    status: 'Em revisão', 
    updatedAt: '10/05/2023',
    description: 'Estudante com deficiência auditiva, utiliza aparelho auditivo.',
    objectives: 'Acompanhar adequadamente as aulas práticas e teóricas de medicina.',
    adaptations: 'Intérprete de libras quando necessário, material visual complementar.',
    evaluationMethods: 'Provas escritas com tempo adicional, avaliações práticas supervisionadas.'
  },
  { 
    id: '4', 
    studentName: 'Ana Costa', 
    matriculation: '20210037', 
    course: 'Psicologia', 
    status: 'Ativo', 
    updatedAt: '05/06/2023' 
  },
  { 
    id: '5', 
    studentName: 'Lucas Ferreira', 
    matriculation: '20210043', 
    course: 'Administração', 
    status: 'Inativo', 
    updatedAt: '18/03/2023' 
  },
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
  const [peiData, setPeiData] = useState<PEI[]>(initialPeiData);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [showPEIForm, setShowPEIForm] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedPEI, setSelectedPEI] = useState<PEI | null>(null);
  const [editingPEI, setEditingPEI] = useState<PEI | null>(null);
  const { toast } = useToast();
  const isMobile = useIsMobile();

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleCourseFilter = (value: string) => {
    setSelectedCourse(value);
  };

  const handleCreatePEI = async (data: PEIFormData) => {
    try {
      const newPEI: PEI = {
        id: (Date.now()).toString(),
        studentName: data.studentName,
        matriculation: data.matriculation,
        course: data.course,
        status: 'Ativo',
        updatedAt: new Date().toLocaleDateString('pt-BR'),
        description: data.description,
        objectives: data.objectives,
        adaptations: data.adaptations,
        evaluationMethods: data.evaluationMethods
      };

      setPeiData(prev => [newPEI, ...prev]);
      
      toast({
        title: "PEI criado",
        description: `PEI para ${data.studentName} criado com sucesso.`,
      });
      
      return true;
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao criar PEI",
        description: "Ocorreu um erro ao criar o PEI. Tente novamente.",
      });
      return false;
    }
  };

  const handleEditPEI = async (data: PEIFormData) => {
    if (!editingPEI) return false;

    try {
      const updatedPEI: PEI = {
        ...editingPEI,
        studentName: data.studentName,
        matriculation: data.matriculation,
        course: data.course,
        updatedAt: new Date().toLocaleDateString('pt-BR'),
        description: data.description,
        objectives: data.objectives,
        adaptations: data.adaptations,
        evaluationMethods: data.evaluationMethods
      };

      setPeiData(prev => 
        prev.map(pei => pei.id === editingPEI.id ? updatedPEI : pei)
      );

      toast({
        title: "PEI atualizado",
        description: `PEI de ${data.studentName} atualizado com sucesso.`,
      });

      setEditingPEI(null);
      return true;
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao atualizar PEI",
        description: "Ocorreu um erro ao atualizar o PEI. Tente novamente.",
      });
      return false;
    }
  };

  const handleViewPEI = (pei: PEI) => {
    setSelectedPEI(pei);
    setShowDetailsDialog(true);
  };

  const handleEditClick = (pei: PEI) => {
    setEditingPEI(pei);
    setShowPEIForm(true);
  };

  const handleDeleteClick = (pei: PEI) => {
    setSelectedPEI(pei);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = () => {
    if (!selectedPEI) return;

    setPeiData(prev => prev.filter(pei => pei.id !== selectedPEI.id));
    
    toast({
      title: "PEI excluído",
      description: `PEI de ${selectedPEI.studentName} excluído com sucesso.`,
    });

    setShowDeleteDialog(false);
    setSelectedPEI(null);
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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold tracking-tight`}>
              Planos Educacionais Individualizados
            </h1>
            <p className={`text-muted-foreground ${isMobile ? 'text-sm' : 'text-base'}`}>
              Gerencie os PEIs dos estudantes.
            </p>
          </div>
          <Button 
            onClick={() => {
              setEditingPEI(null);
              setShowPEIForm(true);
            }} 
            className={`bg-brasil-green hover:bg-brasil-green/90 ${isMobile ? 'w-full text-sm' : ''}`}
            size={isMobile ? 'sm' : 'default'}
          >
            <Plus className={`mr-2 ${isMobile ? 'h-3 w-3' : 'h-4 w-4'}`} />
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
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={() => handleViewPEI(pei)}
                          title="Visualizar PEI"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={() => handleEditClick(pei)}
                          title="Editar PEI"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={() => handleDeleteClick(pei)}
                          title="Excluir PEI"
                        >
                          <Trash className="h-4 w-4 text-destructive" />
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

      <PEIForm
        open={showPEIForm}
        onOpenChange={setShowPEIForm}
        onSubmit={editingPEI ? handleEditPEI : handleCreatePEI}
        initialData={editingPEI ? {
          studentName: editingPEI.studentName,
          matriculation: editingPEI.matriculation,
          course: editingPEI.course,
          description: editingPEI.description || '',
          objectives: editingPEI.objectives || '',
          adaptations: editingPEI.adaptations || '',
          evaluationMethods: editingPEI.evaluationMethods || ''
        } : undefined}
        mode={editingPEI ? 'edit' : 'create'}
      />

      <PEIDetailsDialog
        open={showDetailsDialog}
        onOpenChange={setShowDetailsDialog}
        pei={selectedPEI}
      />

      <DeletePEIDialog
        isOpen={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleConfirmDelete}
        pei={selectedPEI}
      />
    </MainLayout>
  );
};

export default PEIs;
