
import React, { useState, useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Eye, Pencil, Plus, Trash, Ban, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { PAEEForm } from '@/components/peis/PAEEForm';
import { PAEEDetailsDialog } from '@/components/peis/PAEEDetailsDialog';
import { DeletePAEEDialog } from '@/components/peis/DeletePAEEDialog';
import { PAEEFilters } from '@/components/peis/PAEEFilters';
import { PAEEPagination } from '@/components/peis/PAEEPagination';
import { useIsMobile } from '@/hooks/use-mobile';
import { usePAEEs } from '@/hooks/usePAEEs';
import { RoleBasedAccess } from '@/components/auth/RoleBasedAccess';

const PEIs: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    sortBy: 'student_name',
    sortOrder: 'asc' as 'asc' | 'desc'
  });
  const [showPEIForm, setShowPEIForm] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedPEI, setSelectedPEI] = useState<any>(null);
  const [selectedPaeeId, setSelectedPaeeId] = useState<string>('');
  const isMobile = useIsMobile();
  const { paees, loading, deletePAEE, fetchPAEEs } = usePAEEs();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters.search, filters.status, filters.sortBy, filters.sortOrder]);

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

  // Filter data
  const filteredPaees = paees.filter(paee => {
    const studentName = paee.student?.name || '';
    const studentIdentifier = paee.student?.identifier || '';
    
    const matchesSearch = 
      studentName.toLowerCase().includes(filters.search.toLowerCase()) || 
      studentIdentifier.includes(filters.search);
    
    const matchesStatus = filters.status === 'all' || paee.status === filters.status;
    
    return matchesSearch && matchesStatus;
  });

  // Sort data
  const sortedPaees = [...filteredPaees].sort((a, b) => {
    let aValue: any;
    let bValue: any;

    switch (filters.sortBy) {
      case 'student_name':
        aValue = a.student?.name || '';
        bValue = b.student?.name || '';
        break;
      case 'student_identifier':
        aValue = a.student?.identifier || '';
        bValue = b.student?.identifier || '';
        break;
      case 'status':
        aValue = a.status;
        bValue = b.status;
        break;
      case 'updated_at':
      case 'created_at':
        aValue = new Date(a[filters.sortBy]);
        bValue = new Date(b[filters.sortBy]);
        break;
      default:
        return 0;
    }

    if (aValue < bValue) return filters.sortOrder === 'asc' ? -1 : 1;
    if (aValue > bValue) return filters.sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  // Paginate data
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedPaees = sortedPaees.slice(startIndex, startIndex + pageSize);
  const totalPages = Math.ceil(sortedPaees.length / pageSize);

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
          <RoleBasedAccess 
            requiredPermissions={['edit_pei', 'add_pei']} 
            requireAll={true}
            fallback={null}
          >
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

        <PAEEFilters 
          filters={filters}
          onFiltersChange={setFilters}
        />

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
              ) : paginatedPaees.length > 0 ? (
                paginatedPaees.map(paee => (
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
                          onClick={() => handleViewPEI(paee)}
                          title="Visualizar PAEE"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <RoleBasedAccess 
                          requiredPermissions={['edit_pei', 'add_pei']} 
                          requireAll={true}
                          fallback={null}
                        >
                          <Button 
                            variant="outline" 
                            size="icon"
                            onClick={() => handleEdit(paee)}
                            title="Editar PAEE"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </RoleBasedAccess>
                        <RoleBasedAccess 
                          requiredPermissions={['edit_pei', 'add_pei']} 
                          requireAll={true}
                          fallback={null}
                        >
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
                        <RoleBasedAccess 
                          requiredPermissions={['edit_pei', 'add_pei']} 
                          requireAll={true}
                          fallback={null}
                        >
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
                    {filters.search || filters.status !== 'all' 
                      ? 'Nenhum PAEE encontrado com os filtros aplicados.' 
                      : 'Nenhum PAEE cadastrado.'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <PAEEPagination 
          currentPage={currentPage}
          totalPages={totalPages}
          totalCount={sortedPaees.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
        />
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

      <DeletePAEEDialog
        isOpen={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleConfirmDelete}
        paee={selectedPEI}
      />
    </MainLayout>
  );
};

export default PEIs;
