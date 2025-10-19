import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus, X, RefreshCw } from 'lucide-react';
import { useUserBonds } from '@/hooks/useUserBonds';
import { AddBondDialog } from './AddBondDialog';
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

interface UserBondsManagerProps {
  userId: string;
}

export const UserBondsManager: React.FC<UserBondsManagerProps> = ({ userId }) => {
  const { bonds, activeBond, loading, switchBond, addBond, removeBond } = useUserBonds(userId);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bondToDelete, setBondToDelete] = useState<string | null>(null);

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

  const handleRemoveBond = async () => {
    if (!bondToDelete) return;
    
    setIsSubmitting(true);
    await removeBond(bondToDelete);
    setIsSubmitting(false);
    setBondToDelete(null);
  };

  if (loading) {
    return <div className="text-sm text-muted-foreground">Carregando vínculos...</div>;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold text-lg text-gray-800 border-b pb-2">Vínculos</h4>
        <Button
          size="sm"
          onClick={() => setShowAddDialog(true)}
          className="bg-brasil-green hover:bg-brasil-green/90"
        >
          <Plus className="h-3 w-3 mr-1" />
          Adicionar
        </Button>
      </div>

      {bonds.length === 0 ? (
        <p className="text-muted-foreground text-sm">Nenhum vínculo cadastrado.</p>
      ) : (
        <div className="space-y-2">
          {bonds.map((bond) => (
            <div 
              key={bond.id} 
              className="flex items-center justify-between p-3 border rounded-lg bg-gray-50"
            >
              <div className="flex items-center gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant={bond.active ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {bond.type}
                    </Badge>
                    {bond.active && (
                      <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                        Ativo
                      </Badge>
                    )}
                  </div>
                  <span className="text-sm text-gray-600 mt-1 block">
                    {bond.identifier}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {!bond.active && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleSwitchBond(bond.id)}
                    disabled={isSubmitting}
                  >
                    <RefreshCw className="h-3 w-3 mr-1" />
                    Ativar
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setBondToDelete(bond.id)}
                  disabled={isSubmitting || bond.active}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50"
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AddBondDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        onAdd={handleAddBond}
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
            <AlertDialogCancel onClick={() => setBondToDelete(null)}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemoveBond}
              className="bg-red-500 hover:bg-red-600"
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
