import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info } from 'lucide-react';
import { DisciplinesTable } from '@/components/disciplines/DisciplinesTable';
import { DisciplinesFilters } from '@/components/disciplines/DisciplinesFilters';
import { DisciplinesPagination } from '@/components/disciplines/DisciplinesPagination';
import { EditDisciplineDialog } from '@/components/disciplines/EditDisciplineDialog';
import { UserDisciplineManager } from '@/components/disciplines/UserDisciplineManager';
import { useDisciplines, Discipline } from '@/hooks/useDisciplines';
import MainLayout from '@/components/layout/MainLayout';
import { useToast } from '@/hooks/use-toast';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';

const Disciplines: React.FC = () => {
  const { 
    disciplines,
    totalCount,
    loading, 
    fetchDisciplines,
    updateDiscipline
  } = useDisciplines();
  
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showUserManager, setShowUserManager] = useState(false);
  const [selectedDiscipline, setSelectedDiscipline] = useState<Discipline | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userType, setUserType] = useState<string | null>(null);
  
  // Filtros e paginação
  const [filters, setFilters] = useState({ search: '', status: 'all' });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [sortBy, setSortBy] = useState<'name' | 'created_at'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const { user } = useAuth();

  useEffect(() => {
    const getUserType = async () => {
      if (!user?.email) return;
      
      const { data: userData } = await supabase
        .from('users')
        .select('type')
        .eq('email', user.email)
        .single();
      setUserType(userData?.type || null);
    };
    getUserType();
  }, [user]);

  // Fetch disciplines com debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDisciplines({
        page: currentPage,
        pageSize,
        search: filters.search,
        status: filters.status,
        sortBy,
        sortOrder
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [currentPage, pageSize, filters, sortBy, sortOrder]);

  const handleFiltersChange = (newFilters: { search: string; status: string }) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1);
  };

  const handleSort = (field: 'name' | 'created_at') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const totalPages = Math.ceil(totalCount / pageSize);

  const handleEditDiscipline = (discipline: Discipline) => {
    setSelectedDiscipline(discipline);
    setShowEditDialog(true);
  };

  const handleUpdateDiscipline = async (data: { description?: string }) => {
    if (!selectedDiscipline) return false;
    
    setIsSubmitting(true);
    try {
      await updateDiscipline(selectedDiscipline.id, data);
      toast({
        title: "Descrição atualizada",
        description: "A descrição da disciplina foi atualizada com sucesso.",
      });
      fetchDisciplines({
        page: currentPage,
        pageSize,
        search: filters.search,
        status: filters.status,
        sortBy,
        sortOrder
      });
      return true;
    } catch (error) {
      console.error('Erro ao atualizar disciplina:', error);
      toast({
        title: "Erro ao atualizar disciplina",
        description: "Ocorreu um erro ao atualizar a disciplina.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleManageUsers = (discipline: Discipline) => {
    setSelectedDiscipline(discipline);
    setShowUserManager(true);
  };

  return (
    <MainLayout>
      <div className="space-y-4 sm:space-y-6 py-6">
        <div>
          <h1 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold tracking-tight`}>Disciplinas</h1>
          <p className={`text-muted-foreground ${isMobile ? 'text-sm' : 'text-base'}`}>
            Visualize as disciplinas e seus professores responsáveis.
          </p>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            Esta página é para <strong>visualização</strong> de disciplinas. 
            Para gerenciar disciplinas, períodos e turnos, acesse a página de{' '}
            <a href="/cursos" className="underline font-medium hover:text-foreground">Cursos</a>.
          </AlertDescription>
        </Alert>

        <Card className="p-4 sm:p-6">
          <DisciplinesFilters
            filters={filters}
            onFiltersChange={handleFiltersChange}
          />
          
          {!loading && disciplines.length === 0 && (
            <Alert className="my-4">
              <Info className="h-4 w-4" />
              <AlertDescription>
                Nenhuma disciplina encontrada. Se você é docente, entre em contato com o administrador para que disciplinas sejam atribuídas a você.
              </AlertDescription>
            </Alert>
          )}
          
          <DisciplinesTable
            disciplines={disciplines}
            loading={loading}
            onEdit={userType !== 'Docente' ? handleEditDiscipline : undefined}
            onManageUsers={handleManageUsers}
            isDocente={userType === 'Docente'}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={handleSort}
          />
          <DisciplinesPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalCount={totalCount}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={handlePageSizeChange}
          />
        </Card>

        <EditDisciplineDialog
          open={showEditDialog}
          onOpenChange={setShowEditDialog}
          discipline={selectedDiscipline}
          onSave={handleUpdateDiscipline}
          isSubmitting={isSubmitting}
        />

        {selectedDiscipline && (
          <UserDisciplineManager
            open={showUserManager}
            onOpenChange={setShowUserManager}
            discipline={selectedDiscipline}
          />
        )}
      </div>
    </MainLayout>
  );
};

export default Disciplines;
