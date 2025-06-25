
import React, { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { DisciplinesTable } from '@/components/disciplines/DisciplinesTable';
import { DisciplineForm } from '@/components/disciplines/DisciplineForm';
import { UserDisciplineManager } from '@/components/disciplines/UserDisciplineManager';
import { useDisciplines, Discipline } from '@/hooks/useDisciplines';
import { useUsers } from '@/hooks/useUsers';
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

const Disciplines = () => {
  const [showForm, setShowForm] = useState(false);
  const [showUserManager, setShowUserManager] = useState(false);
  const [selectedDiscipline, setSelectedDiscipline] = useState<Discipline | null>(null);
  const [disciplineToDelete, setDisciplineToDelete] = useState<string | null>(null);

  const {
    disciplines,
    userDisciplines,
    loading: disciplinesLoading,
    createDiscipline,
    assignUserToDiscipline,
    removeUserFromDiscipline,
    deleteDiscipline
  } = useDisciplines();

  const { users, loading: usersLoading } = useUsers();

  const handleCreateDiscipline = async (data: { name: string; code: string; description?: string }) => {
    return await createDiscipline(data);
  };

  const handleManageUsers = (discipline: Discipline) => {
    setSelectedDiscipline(discipline);
    setShowUserManager(true);
  };

  const handleDeleteConfirm = async () => {
    if (disciplineToDelete) {
      await deleteDiscipline(disciplineToDelete);
      setDisciplineToDelete(null);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Disciplinas</h1>
            <p className="text-muted-foreground text-sm sm:text-base">
              Gerencie as disciplinas e suas atribuições de professores.
            </p>
          </div>
          <Button 
            onClick={() => setShowForm(true)} 
            className="bg-brasil-green hover:bg-brasil-green/90 w-full sm:w-auto"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nova Disciplina
          </Button>
        </div>

        {/* Tabela de Disciplinas */}
        <DisciplinesTable
          disciplines={disciplines}
          loading={disciplinesLoading}
          onDelete={setDisciplineToDelete}
          onManageUsers={handleManageUsers}
        />

        {/* Formulário de Disciplina */}
        <DisciplineForm
          open={showForm}
          onOpenChange={setShowForm}
          onSubmit={handleCreateDiscipline}
          loading={disciplinesLoading}
        />

        {/* Gerenciador de Usuários */}
        <UserDisciplineManager
          open={showUserManager}
          onOpenChange={setShowUserManager}
          discipline={selectedDiscipline}
          users={users}
          userDisciplines={userDisciplines}
          onAssignUser={assignUserToDiscipline}
          onRemoveUser={removeUserFromDiscipline}
          loading={disciplinesLoading}
        />

        {/* Dialog de Confirmação de Exclusão */}
        <AlertDialog 
          open={!!disciplineToDelete} 
          onOpenChange={() => setDisciplineToDelete(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja excluir esta disciplina? Esta ação não pode ser desfeita.
                Todos os relacionamentos com professores também serão removidos.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleDeleteConfirm}
                className="bg-red-500 hover:bg-red-600"
              >
                Excluir
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
};

export default Disciplines;
