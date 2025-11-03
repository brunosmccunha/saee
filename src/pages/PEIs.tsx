
import React, { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
import { Eye, Pencil, Plus, Search, Trash, Ban, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { PAEEForm } from '@/components/peis/PAEEForm';
import { PAEEDetailsDialog } from '@/components/peis/PAEEDetailsDialog';
import { DeletePEIDialog } from '@/components/peis/DeletePEIDialog';
import { useIsMobile } from '@/hooks/use-mobile';
import { usePAEEs } from '@/hooks/usePAEEs';
import { RoleBasedAccess } from '@/components/auth/RoleBasedAccess';

const PEIs: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showPEIForm, setShowPEIForm] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedPEI, setSelectedPEI] = useState<any>(null);
  const [selectedPaeeId, setSelectedPaeeId] = useState<string>('');
  const isMobile = useIsMobile();
  const { paees, loading, deletePAEE, fetchPAEEs } = usePAEEs();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleViewPEI = (paee: any) => {
    setSelectedPaeeId(paee.id);
    setShowDetailsDialog(true);
  };

  const handleDeleteClick = (paee: any) => {
    setSelectedPEI(paee);
    setShowDeleteDialog(true);
  };

  const handleEdit = (paee: any) => {
    navigate(`/paees/${paee.id}`);
  };

  const handleToggleStatus = async (paee: any) => {
    const newStatus = paee.status === 'Inativo' ? 'Ativo' : 'Inativo';
    
    const { error } = await supabase
      .from('paees')
      .update({ status: newStatus })
      .eq('id', paee.id);
      
    if (!error) {
      toast({ 
        title: `PAEE ${newStatus === 'Inativo' ? 'desativado' : 'ativado'} com sucesso` 
      });
      fetchPAEEs();
    } else {
      toast({ 
        variant: "destructive",
        title: "Erro ao atualizar status",
        description: error.message
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedPEI) return;

    try {
      await deletePAEE(selectedPEI.id);
      setShowDeleteDialog(false);
      setSelectedPEI(null);
    } catch (error) {
      // Error já tratado no hook
    }
  };

  const handleFormClose = (success?: boolean) => {
    setShowPEIForm(false);
    if (success) {
      fetchPAEEs();
    }
  };

  const filteredData = paees.filter(paee => {
    const studentName = paee.student?.name || '';
    const studentIdentifier = paee.student?.identifier || '';
    
    const matchesSearch = 
      studentName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      studentIdentifier.includes(searchTerm);
    
    const matchesStatus = statusFilter === 'all' || paee.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <MainLayout>
      <div className="space-y-6 py-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold tracking-tight`}>
              PAEE/PEI
            </h1>
            <p className={`text-muted-foreground ${isMobile ? 'text-sm' : 'text-base'}`}>
              Gerencie os Planos de Atendimento Educacional Especializado dos estudantes.
            </p>
          </div>
          <RoleBasedAccess requiredPermission="add_pei" fallback={null}>
            <Button 
              onClick={() => setShowPEIForm(true)}
              className={`bg-brasil-green hover:bg-brasil-green/90 ${isMobile ? 'w-full text-sm' : ''}`}
              size={isMobile ? 'sm' : 'default'}
            >
              <Plus className={`mr-2 ${isMobile ? 'h-3 w-3' : 'h-4 w-4'}`} />
              Adicionar PAEE
            </Button>
          </RoleBasedAccess>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-500 h-4 w-4" />
            <Input
              placeholder="Buscar por nome ou matrícula"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
          </div>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Filtrar por status" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="Em elaboração">Em elaboração</SelectItem>
                <SelectItem value="Ativo">Ativo</SelectItem>
                <SelectItem value="Em revisão">Em revisão</SelectItem>
                <SelectItem value="Não autorizado">Não autorizado</SelectItem>
                <SelectItem value="Inativo">Inativo</SelectItem>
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
                <TableHead className="hidden md:table-cell">Status</TableHead>
                <TableHead className="hidden md:table-cell">Atualizado em</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    Carregando...
                  </TableCell>
                </TableRow>
              ) : filteredData.length > 0 ? (
                filteredData.map(paee => (
                  <TableRow key={paee.id}>
                    <TableCell className="font-medium">{paee.student?.name || '-'}</TableCell>
                    <TableCell>{paee.student?.identifier || '-'}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge variant={
                        paee.status === 'Ativo' ? 'default' :
                        paee.status === 'Em revisão' ? 'secondary' :
                        paee.status === 'Não autorizado' ? 'destructive' :
                        'outline'
                      }>
                        {paee.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {new Date(paee.updated_at).toLocaleDateString('pt-BR')}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={() => navigate(`/paee-view/${paee.id}`)}
                          title="Visualização Completa do PAEE"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <RoleBasedAccess requiredPermission="edit_pei" fallback={null}>
                          <Button 
                            variant="outline" 
                            size="icon"
                            onClick={() => handleEdit(paee)}
                            title="Editar PAEE"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </RoleBasedAccess>
                        <RoleBasedAccess requiredPermission="edit_pei" fallback={null}>
                          <Button 
                            variant="outline" 
                            size="icon"
                            onClick={() => handleToggleStatus(paee)}
                            title={paee.status === 'Inativo' ? 'Ativar PAEE' : 'Desativar PAEE'}
                          >
                            {paee.status === 'Inativo' ? (
                              <Check className="h-4 w-4 text-green-600" />
                            ) : (
                              <Ban className="h-4 w-4 text-orange-600" />
                            )}
                          </Button>
                        </RoleBasedAccess>
                        <RoleBasedAccess requiredPermission="delete_pei" fallback={null}>
                          <Button 
                            variant="outline" 
                            size="icon"
                            onClick={() => handleDeleteClick(paee)}
                            title="Excluir PAEE"
                          >
                            <Trash className="h-4 w-4 text-destructive" />
                          </Button>
                        </RoleBasedAccess>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    Nenhum PAEE encontrado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <PAEEForm
        open={showPEIForm}
        onOpenChange={handleFormClose}
      />

      <PAEEDetailsDialog
        open={showDetailsDialog}
        onOpenChange={setShowDetailsDialog}
        paeeId={selectedPaeeId}
        onPEIDeleted={() => fetchPAEEs()}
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
