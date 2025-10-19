import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus, X, Power, PowerOff, Pencil, AlertCircle } from 'lucide-react';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface UserBondsManagerProps {
  userId: string;
}

export const UserBondsManager: React.FC<UserBondsManagerProps> = ({ userId }) => {
  const { bonds, activeBond, loading, switchBond, addBond, updateBond, deactivateBond, removeBond } = useUserBonds(userId);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bondToDelete, setBondToDelete] = useState<string | null>(null);
  const [bondToEdit, setBondToEdit] = useState<UserBond | null>(null);

  const handleAddBond = async (type: string, identifier: string) => {
    setIsSubmitting(true);
    const success = await addBond(type, identifier);
    setIsSubmitting(false);
    return success;
  };

  const handleSwitchBond = async (bondId: string) => {
    setIsSubmitting(true);
    await switchBond(bondId);
    setIsSubmitting(false);
  };

  const handleUpdateBond = async (bondId: string, type: string, identifier: string) => {
    setIsSubmitting(true);
    const success = await updateBond(bondId, type, identifier);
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

  const handleEditClick = (bond: UserBond) => {
    setBondToEdit(bond);
    setShowEditDialog(true);
  };

  if (loading) {
    return <div className="text-sm text-muted-foreground">Carregando vínculos...</div>;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold text-lg">Vínculos</h4>
        <Button
          size="sm"
          onClick={() => setShowAddDialog(true)}
        >
          <Plus className="h-3 w-3 mr-1" />
          Adicionar
        </Button>
      </div>

      {/* Etapa 9: Feedback visual para múltiplos vínculos */}
      {bonds.length > 1 && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Múltiplos vínculos detectados</AlertTitle>
          <AlertDescription>
            Este usuário possui {bonds.length} vínculos. Apenas o vínculo <strong>ativo</strong> determina 
            onde ele pode ser adicionado (PAEEs, disciplinas, coordenações, etc). 
            <br />
            <strong>Importante:</strong> Um usuário não pode ser docente e estudante do mesmo curso.
          </AlertDescription>
        </Alert>
      )}

      {bonds.length === 0 ? (
        <p className="text-muted-foreground text-sm">Nenhum vínculo cadastrado.</p>
      ) : (
        <div className="space-y-2">
          {bonds.map((bond) => {
            const canRemove = bonds.length > 1;
            
            return (
              <div 
                key={bond.id} 
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">{bond.type}</span>
                    {bond.active && (
                      <Badge variant="default" className="text-xs">
                        Ativo
                      </Badge>
                    )}
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {bond.identifier}
                  </span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEditClick(bond)}
                    disabled={isSubmitting}
                    className="h-8"
                  >
                    <Pencil className="h-3 w-3 mr-1" />
                    Editar
                  </Button>
                  
                  {bond.active ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeactivateBond(bond.id)}
                      disabled={isSubmitting}
                      className="h-8"
                    >
                      <PowerOff className="h-3 w-3 mr-1" />
                      Desativar
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleSwitchBond(bond.id)}
                      disabled={isSubmitting}
                      className="h-8"
                    >
                      <Power className="h-3 w-3 mr-1" />
                      Ativar
                    </Button>
                  )}
                  
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setBondToDelete(bond.id)}
                    disabled={isSubmitting || !canRemove}
                    className="h-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                    title={!canRemove ? "Usuário deve ter pelo menos 1 vínculo" : "Remover vínculo"}
                  >
                    <X className="h-3 w-3" />
                  </Button>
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
