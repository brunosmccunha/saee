import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus, X, PowerOff, Pencil, AlertCircle, Power } from 'lucide-react';
import { useUserBonds } from '@/hooks/useUserBonds';
import { AddBondDialog } from './AddBondDialog';
import { EditBondDialog } from './EditBondDialog';
import { UserBond } from '@/types/userBonds';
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
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface UserBondsManagerProps {
  userId: string;
}

export const UserBondsManager: React.FC<UserBondsManagerProps> = ({ userId }) => {
  const { bonds, loading, addBond, updateBond, deactivateBond, removeBond, reactivateBond, fetchBonds } = useUserBonds(userId);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bondToDelete, setBondToDelete] = useState<string | null>(null);
  const [bondToEdit, setBondToEdit] = useState<UserBond | null>(null);

  const handleAddBond = async (
    type: string, 
    identifier: string, 
    courseId?: string, 
    turno?: string
  ) => {
    setIsSubmitting(true);
    const success = await addBond(type, identifier, courseId, turno);
    setIsSubmitting(false);
    return success;
  };

  const handleUpdateBond = async (
    bondId: string, 
    type: string, 
    identifier: string,
    courseId?: string,
    turno?: string
  ) => {
    setIsSubmitting(true);
    const success = await updateBond(bondId, type, identifier, courseId, turno);
    setIsSubmitting(false);
    return success;
  };

  const handleDeactivateBond = async (bondId: string) => {
    setIsSubmitting(true);
    const success = await deactivateBond(bondId);
    setIsSubmitting(false);
    return success;
  };

  const handleRemoveBond = async () => {
    if (!bondToDelete) return;
    
    setIsSubmitting(true);
    const success = await removeBond(bondToDelete);
    setIsSubmitting(false);
    
    if (success) {
      setBondToDelete(null);
    }
  };

  const handleReactivateBond = async (bondId: string) => {
    setIsSubmitting(true);
    await reactivateBond(bondId);
    setIsSubmitting(false);
  };

  const handleEditClick = async (bond: UserBond) => {
    // Forçar atualização antes de editar
    await fetchBonds();
    
    // Buscar o bond atualizado
    const updatedBond = bonds.find(b => b.id === bond.id);
    setBondToEdit(updatedBond || bond);
    setShowEditDialog(true);
  };

  if (loading) {
    return <div className="text-sm text-muted-foreground">Carregando vínculos...</div>;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold text-lg">Vínculos</h4>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={async () => {
              setIsSubmitting(true);
              await fetchBonds();
              setIsSubmitting(false);
            }}
            disabled={isSubmitting || loading}
            className="text-xs"
          >
            {isSubmitting ? '🔄 Atualizando...' : '🔄 Atualizar'}
          </Button>
          <Button
            size="sm"
            onClick={() => setShowAddDialog(true)}
          >
            <Plus className="h-3 w-3 mr-1" />
            Adicionar
          </Button>
        </div>
      </div>

      {bonds.filter(b => b.active).length > 1 && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Múltiplos vínculos detectados</AlertTitle>
          <AlertDescription>
            Este usuário possui {bonds.filter(b => b.active).length} vínculos ativos simultaneamente. 
            O sistema usará automaticamente:
            <br />
            • <strong>Matrícula de estudante</strong> para PAEEs e perfis de estudantes
            <br />
            • <strong>Matrícula de servidor</strong> para PEIs, coordenações e perfis de servidores
          </AlertDescription>
        </Alert>
      )}

      {bonds.length === 0 ? (
        <p className="text-muted-foreground text-sm">Nenhum vínculo cadastrado.</p>
      ) : (
        <div className="space-y-2">
          {bonds.map((bond) => {
            const activeBonds = bonds.filter(b => b.active);
            const canRemove = activeBonds.length > 1 && !bond.is_in_use && bond.active;
            
            return (
              <div 
                key={bond.id} 
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">{bond.type}</span>
                    {bond.is_in_use && (
                      <Badge variant="secondary" className="text-xs">
                        Em uso
                      </Badge>
                    )}
                    {!bond.active && (
                      <Badge variant="outline" className="text-xs text-muted-foreground">
                        Inativo
                      </Badge>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <div>Matrícula: {bond.identifier}</div>
                    {bond.type === 'Estudante' && bond.course && (
                      <div className="mt-1">
                        <span className="font-medium">{bond.course.name}</span>
                        {bond.turno && ` - ${bond.turno}`}
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {!bond.active ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleReactivateBond(bond.id)}
                      disabled={isSubmitting}
                      className="h-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                      title="Reativar vínculo"
                    >
                      <Power className="h-3 w-3 mr-1" />
                      Reativar
                    </Button>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditClick(bond)}
                        disabled={isSubmitting || bond.used_in_history}
                        className="h-8"
                        title={bond.used_in_history ? "Não é possível editar vínculo usado em documentos" : "Editar vínculo"}
                      >
                        <Pencil className="h-3 w-3 mr-1" />
                        Editar
                      </Button>
                      
                      {activeBonds.length > 1 && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeactivateBond(bond.id)}
                          disabled={isSubmitting}
                          className="h-8 text-orange-500 hover:text-orange-700 hover:bg-orange-50"
                          title="Ocultar vínculo (mantém histórico)"
                        >
                          <PowerOff className="h-3 w-3 mr-1" />
                          Desativar
                        </Button>
                      )}
                      
                      {!bond.is_in_use && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setBondToDelete(bond.id)}
                          disabled={isSubmitting || !canRemove}
                          className="h-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                          title={activeBonds.length <= 1 ? "Usuário deve ter pelo menos 1 vínculo" : "Remover vínculo permanentemente"}
                        >
                          <X className="h-3 w-3" />
                          Excluir
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AddBondDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        onAdd={handleAddBond}
        isSubmitting={isSubmitting}
      />

      <EditBondDialog
        open={showEditDialog}
        onOpenChange={(open) => {
          setShowEditDialog(open);
          if (!open) setBondToEdit(null);
        }}
        bond={bondToEdit}
        onSave={handleUpdateBond}
        isSubmitting={isSubmitting}
      />

      <AlertDialog open={!!bondToDelete} onOpenChange={() => setBondToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Remoção</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover este vínculo? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSubmitting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleRemoveBond}
              disabled={isSubmitting}
              className="bg-red-500 hover:bg-red-600"
            >
              {isSubmitting ? 'Removendo...' : 'Remover'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
