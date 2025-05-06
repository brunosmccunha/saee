
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Group } from '@/types/permissionGroups';
import { Trash } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

interface GroupsListProps {
  groups: Group[];
  selectedGroup: Group | null;
  loading: boolean;
  onSelectGroup: (group: Group) => void;
  onDeleteGroup: (group: Group) => void;
}

const GroupsList: React.FC<GroupsListProps> = ({ 
  groups, 
  selectedGroup, 
  loading, 
  onSelectGroup,
  onDeleteGroup
}) => {
  const [groupToDelete, setGroupToDelete] = useState<Group | null>(null);

  const handleDeleteClick = (group: Group) => {
    setGroupToDelete(group);
  };

  const handleConfirmDelete = () => {
    if (groupToDelete) {
      onDeleteGroup(groupToDelete);
      setGroupToDelete(null);
    }
  };

  return (
    <Card className="md:col-span-3">
      <CardHeader>
        <CardTitle>Grupos</CardTitle>
        <CardDescription>Selecione um grupo para gerenciar seus perfis</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {groups.map(group => (
            <div key={group.id} className="flex items-center space-x-2">
              <Button
                variant={selectedGroup?.id === group.id ? "default" : "outline"}
                className={`w-full justify-start ${selectedGroup?.id === group.id ? "bg-brasil-green hover:bg-brasil-green/90" : ""}`}
                onClick={() => onSelectGroup(group)}
              >
                {group.name}
              </Button>
              <Button 
                variant="outline" 
                size="icon"
                onClick={() => handleDeleteClick(group)}
                title="Excluir grupo"
              >
                <Trash className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
          {groups.length === 0 && !loading && (
            <p className="text-center text-muted-foreground py-4">
              Nenhum grupo encontrado
            </p>
          )}
        </div>
      </CardContent>

      <AlertDialog open={!!groupToDelete} onOpenChange={(open) => !open && setGroupToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o grupo "{groupToDelete?.name}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmDelete}
              className="bg-destructive hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
};

export default GroupsList;
