
import React, { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from '@/components/ui/dialog';
import { 
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  Plus, 
  Search, 
  CalendarIcon, 
  Clock, 
  User, 
  AlertCircle, 
  CheckCircle2, 
  HelpCircle, 
  XCircle,
  Edit,
  Trash
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';

// Mock data for demands
const mockDemands = [
  {
    id: '1',
    title: 'Adaptação de material didático',
    description: 'Adaptar material de matemática para o estudante João Silva',
    status: 'pending',
    priority: 'high',
    created_at: '2023-04-10T10:00:00Z',
    due_date: '2023-04-20T18:00:00Z',
    assignee: 'Maria Oliveira',
    pei: 'PEI-2023-001',
    student: 'João Silva'
  },
  {
    id: '2',
    title: 'Avaliação de progresso bimestral',
    description: 'Realizar avaliação de progresso do estudante Ana Costa para o primeiro bimestre',
    status: 'in_progress',
    priority: 'medium',
    created_at: '2023-04-05T14:30:00Z',
    due_date: '2023-04-15T18:00:00Z',
    assignee: 'Carlos Santos',
    pei: 'PEI-2023-002',
    student: 'Ana Costa'
  },
  {
    id: '3',
    title: 'Reunião com responsáveis',
    description: 'Agendar reunião com os pais do estudante Pedro Mendes para discutir progresso',
    status: 'completed',
    priority: 'medium',
    created_at: '2023-03-20T09:15:00Z',
    due_date: '2023-03-30T16:00:00Z',
    assignee: 'Juliana Ferreira',
    pei: 'PEI-2023-003',
    student: 'Pedro Mendes'
  },
  {
    id: '4',
    title: 'Elaboração de atividades adaptadas',
    description: 'Criar atividades adaptadas para o estudante Lucas Gomes',
    status: 'pending',
    priority: 'low',
    created_at: '2023-04-08T11:20:00Z',
    due_date: '2023-04-25T18:00:00Z',
    assignee: 'Roberto Alves',
    pei: 'PEI-2023-004',
    student: 'Lucas Gomes'
  },
  {
    id: '5',
    title: 'Atualização do PEI',
    description: 'Atualizar o PEI da estudante Clara Dias conforme novas recomendações',
    status: 'in_progress',
    priority: 'high',
    created_at: '2023-04-02T16:45:00Z',
    due_date: '2023-04-12T18:00:00Z',
    assignee: 'Paulo Ribeiro',
    pei: 'PEI-2023-005',
    student: 'Clara Dias'
  }
];

// Status and priority mappings for UI
const statusMap = {
  pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-800', icon: HelpCircle },
  in_progress: { label: 'Em Andamento', color: 'bg-blue-100 text-blue-800', icon: Clock },
  completed: { label: 'Concluída', color: 'bg-green-100 text-green-800', icon: CheckCircle2 },
  cancelled: { label: 'Cancelada', color: 'bg-red-100 text-red-800', icon: XCircle }
};

const priorityMap = {
  low: { label: 'Baixa', color: 'bg-gray-100 text-gray-800' },
  medium: { label: 'Média', color: 'bg-blue-100 text-blue-800' },
  high: { label: 'Alta', color: 'bg-red-100 text-red-800' }
};

// Type definition for form data
interface DemandFormData {
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  dueDate: Date | undefined;
  assignee: string;
  pei: string;
  student: string;
}

const Demands: React.FC = () => {
  const [demands, setDemands] = useState(mockDemands);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedDemand, setSelectedDemand] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState('all');
  const [formData, setFormData] = useState<DemandFormData>({
    title: '',
    description: '',
    status: 'pending',
    priority: 'medium',
    dueDate: undefined,
    assignee: '',
    pei: '',
    student: ''
  });
  const { toast } = useToast();

  // Filter demands based on search term and active tab
  const filteredDemands = demands.filter(demand => {
    const matchesSearch = 
      demand.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      demand.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      demand.student.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesTab = 
      activeTab === 'all' || 
      (activeTab === 'pending' && demand.status === 'pending') ||
      (activeTab === 'in_progress' && demand.status === 'in_progress') ||
      (activeTab === 'completed' && demand.status === 'completed');
    
    return matchesSearch && matchesTab;
  });

  // Reset form data
  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      status: 'pending',
      priority: 'medium',
      dueDate: undefined,
      assignee: '',
      pei: '',
      student: ''
    });
  };

  // Open form for creating or editing a demand
  const openForm = (demand?: any) => {
    if (demand) {
      setFormData({
        title: demand.title,
        description: demand.description,
        status: demand.status,
        priority: demand.priority,
        dueDate: new Date(demand.due_date),
        assignee: demand.assignee,
        pei: demand.pei,
        student: demand.student
      });
      setSelectedDemand(demand);
    } else {
      resetForm();
      setSelectedDemand(null);
    }
    setIsFormOpen(true);
  };

  // Handle form submission
  const handleSubmit = () => {
    if (selectedDemand) {
      // Update existing demand
      const updatedDemands = demands.map(d => 
        d.id === selectedDemand.id 
          ? {
              ...d,
              title: formData.title,
              description: formData.description,
              status: formData.status,
              priority: formData.priority,
              due_date: formData.dueDate?.toISOString() || new Date().toISOString(),
              assignee: formData.assignee,
              pei: formData.pei,
              student: formData.student
            } 
          : d
      );
      setDemands(updatedDemands);
      toast({
        title: "Demanda atualizada",
        description: "A demanda foi atualizada com sucesso",
      });
    } else {
      // Create new demand
      const newDemand = {
        id: `${demands.length + 1}`,
        title: formData.title,
        description: formData.description,
        status: formData.status,
        priority: formData.priority,
        created_at: new Date().toISOString(),
        due_date: formData.dueDate?.toISOString() || new Date().toISOString(),
        assignee: formData.assignee,
        pei: formData.pei,
        student: formData.student
      };
      setDemands([...demands, newDemand]);
      toast({
        title: "Demanda criada",
        description: "A demanda foi criada com sucesso",
      });
    }
    
    setIsFormOpen(false);
    resetForm();
  };

  // Handle demand deletion
  const handleDelete = () => {
    if (selectedDemand) {
      const updatedDemands = demands.filter(d => d.id !== selectedDemand.id);
      setDemands(updatedDemands);
      toast({
        title: "Demanda excluída",
        description: "A demanda foi excluída com sucesso",
      });
    }
    setIsDeleteDialogOpen(false);
    setSelectedDemand(null);
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "dd/MM/yyyy", { locale: ptBR });
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Demandas</h1>
            <p className="text-muted-foreground">
              Crie e monitore demandas relacionadas aos PEIs dos estudantes.
            </p>
          </div>
          <Button
            onClick={() => openForm()}
            className="bg-brasil-green hover:bg-brasil-green/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Adicionar Demanda
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative w-full">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-500 h-4 w-4" />
            <Input
              placeholder="Buscar por título, descrição ou estudante"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="all">Todas</TabsTrigger>
            <TabsTrigger value="pending">Pendentes</TabsTrigger>
            <TabsTrigger value="in_progress">Em Andamento</TabsTrigger>
            <TabsTrigger value="completed">Concluídas</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-4">
            {filteredDemands.length > 0 ? (
              filteredDemands.map(demand => (
                <Card key={demand.id} className="overflow-hidden">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`p-1.5 rounded-full ${statusMap[demand.status as keyof typeof statusMap].color}`}>
                          {React.createElement(statusMap[demand.status as keyof typeof statusMap].icon, { size: 16 })}
                        </div>
                        <CardTitle className="text-lg">{demand.title}</CardTitle>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={priorityMap[demand.priority as keyof typeof priorityMap].color}>
                          {priorityMap[demand.priority as keyof typeof priorityMap].label}
                        </Badge>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => openForm(demand)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => {
                            setSelectedDemand(demand);
                            setIsDeleteDialogOpen(true);
                          }}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-sm text-gray-700">{demand.description}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <User className="h-4 w-4 text-gray-500" />
                          <span>Responsável: {demand.assignee}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <CalendarIcon className="h-4 w-4 text-gray-500" />
                          <span>Prazo: {formatDate(demand.due_date)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <AlertCircle className="h-4 w-4 text-gray-500" />
                          <span>PEI: {demand.pei}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <User className="h-4 w-4 text-gray-500" />
                          <span>Estudante: {demand.student}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center p-8 border rounded-md">
                <p className="text-center text-gray-500 mb-4">
                  Nenhuma demanda encontrada com os critérios atuais.
                </p>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchTerm('');
                    setActiveTab('all');
                  }}
                >
                  Limpar filtros
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Add/Edit Demand Form */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {selectedDemand ? 'Editar Demanda' : 'Adicionar Demanda'}
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[70vh]">
            <div className="space-y-4 px-1 py-2">
              <div className="space-y-2">
                <Label htmlFor="title">Título *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Digite o título da demanda"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Descrição *</Label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Descreva a demanda em detalhes"
                  className="w-full min-h-24 p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-brasil-green"
                />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status">Status *</Label>
                  <Select 
                    value={formData.status} 
                    onValueChange={(value: any) => setFormData({ ...formData, status: value })}
                  >
                    <SelectTrigger id="status">
                      <SelectValue placeholder="Selecione o status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="pending">Pendente</SelectItem>
                        <SelectItem value="in_progress">Em Andamento</SelectItem>
                        <SelectItem value="completed">Concluída</SelectItem>
                        <SelectItem value="cancelled">Cancelada</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="priority">Prioridade *</Label>
                  <Select 
                    value={formData.priority} 
                    onValueChange={(value: any) => setFormData({ ...formData, priority: value })}
                  >
                    <SelectTrigger id="priority">
                      <SelectValue placeholder="Selecione a prioridade" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="low">Baixa</SelectItem>
                        <SelectItem value="medium">Média</SelectItem>
                        <SelectItem value="high">Alta</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="due-date">Prazo *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.dueDate ? (
                        format(formData.dueDate, "PPP", { locale: ptBR })
                      ) : (
                        <span>Selecione uma data</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.dueDate}
                      onSelect={(date) => setFormData({ ...formData, dueDate: date })}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="assignee">Responsável *</Label>
                <Input
                  id="assignee"
                  value={formData.assignee}
                  onChange={(e) => setFormData({ ...formData, assignee: e.target.value })}
                  placeholder="Nome do responsável pela demanda"
                />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="pei">PEI Relacionado *</Label>
                  <Input
                    id="pei"
                    value={formData.pei}
                    onChange={(e) => setFormData({ ...formData, pei: e.target.value })}
                    placeholder="Código do PEI"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="student">Estudante *</Label>
                  <Input
                    id="student"
                    value={formData.student}
                    onChange={(e) => setFormData({ ...formData, student: e.target.value })}
                    placeholder="Nome do estudante"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox id="notify" />
                  <Label htmlFor="notify">Notificar responsável sobre a demanda</Label>
                </div>
              </div>
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setIsFormOpen(false);
                resetForm();
              }}
            >
              Cancelar
            </Button>
            <Button 
              className="bg-brasil-green hover:bg-brasil-green/90"
              onClick={handleSubmit}
              disabled={!formData.title || !formData.description || !formData.dueDate || !formData.assignee || !formData.pei || !formData.student}
            >
              {selectedDemand ? 'Atualizar' : 'Criar'} Demanda
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Demanda</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a demanda "{selectedDemand?.title}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </MainLayout>
  );
};

export default Demands;
