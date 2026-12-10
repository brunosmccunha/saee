
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Group } from '@/types/permissionGroups';
import { Trash, Plus, Edit } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useIsMobile } from '@/hooks/use-mobile';

interface GroupsListProps {
  groups: Group[];
  selectedGroup: Group | null;
  loading: boolean;
  onSelectGroup: (group: Group) => void;
  onDeleteGroup: (group: Group) => void;
  onDeleteMultipleGroups?: (groupIds: string[]) => void;
  onAddGroup: () => void;
  onEditGroup: (group: Group) => void;
}

const GroupsList: React.FC<GroupsListProps> = ({ 
  groups, 
  selectedGroup, 
  loading, 
  onSelectGroup,
  onDeleteGroup,
  onDeleteMultipleGroups,
  onAddGroup,
  onEditGroup
}) => {
  const [groupToDelete, setGroupToDelete] = useState<Group | null>(null);
  const [isMultiSelectMode, setIsMultiSelectMode] = useState(false);
  const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>([]);
  const [showMultiDeleteDialog, setShowMultiDeleteDialog] = useState(false);
  const isMobile = useIsMobile();

  const handleDeleteClick = (group: Group) => {
    setGroupToDelete(group);
  };

  const handleConfirmDelete = () => {
    if (groupToDelete) {
      onDeleteGroup(groupToDelete);
      setGroupToDelete(null);
    }
  };

  const handleToggleGroupSelection = (groupId: string) => {
    setSelectedGroupIds(prev => 
      prev.includes(groupId) 
        ? prev.filter(id => id !== groupId)
        : [...prev, groupId]
    );
  };

  const handleDeleteSelected = () => {
    if (selectedGroupIds.length > 0 && onDeleteMultipleGroups) {
      onDeleteMultipleGroups(selectedGroupIds);
      setSelectedGroupIds([]);
      setIsMultiSelectMode(false);
    }
  };

  const canDeleteSelected = selectedGroupIds.length > 0;
  
  // Filtrar grupos selecionáveis (excluir "Administração Geral")
  const selectableGroups = groups.filter(g => g.name !== 'Administração Geral');

  return (
    <Card className="lg:col-span-4">
      <CardHeader className={`${isMobile ? 'pb-2' : 'pb-3'} flex flex-row items-center justify-between`}>
        <div>
          <CardTitle className={`${isMobile ? 'text-base' : 'text-lg sm:text-xl'}`}>Grupos</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Selecione um grupo para gerenciar seus perfis
          </CardDescription>
        </div>
        <Button
          onClick={onAddGroup}
          size="sm"
          className="bg-brasil-green hover:bg-brasil-green/90"
        >
          <Plus className="h-4 w-4 mr-1" />
          Novo
        </Button>
      </CardHeader>
      <CardContent className={isMobile ? 'px-3' : ''}>
        {groups.length > 0 && onDeleteMultipleGroups && (
          <div className="flex flex-col sm:flex-row gap-2 mb-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsMultiSelectMode(!isMultiSelectMode);
                setSelectedGroupIds([]);
              }}
            >
              {isMultiSelectMode ? 'Cancelar Seleção' : 'Seleção Múltipla'}
            </Button>
            
            {isMultiSelectMode && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const allSelectableIds = selectableGroups.map(g => g.id);
                    setSelectedGroupIds(allSelectableIds);
                  }}
                >
                  Selecionar Todos
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setShowMultiDeleteDialog(true)}
                  disabled={!canDeleteSelected}
                >
                  <Trash className="mr-2 h-4 w-4" />
                  Excluir Selecionados ({selectedGroupIds.length})
                </Button>
              </>
            )}
          </div>
        )}
        
        <div className="space-y-2">
          {groups.map(group => (
            <div key={group.id} className="flex items-center space-x-2">
              {isMultiSelectMode && (
                <Checkbox
                  checked={selectedGroupIds.includes(group.id)}
                  onCheckedChange={() => handleToggleGroupSelection(group.id)}
                  disabled={group.name === 'Administração Geral'}
                />
              )}
              
              <Button
                variant={selectedGroup?.id === group.id ? "default" : "outline"}
                className={`flex-1 justify-start text-xs sm:text-sm lg:text-base py-2 ${
                  selectedGroup?.id === group.id 
                    ? "bg-brasil-green hover:bg-brasil-green/90" 
                    : ""
                } ${isMobile ? 'h-10' : 'h-11'}`}
                onClick={() => !isMultiSelectMode && onSelectGroup(group)}
              >
                <div className="flex items-center gap-2 w-full">
                  <span className="truncate">{group.name}</span>
                  {group.is_protected && (
                    <Badge variant="secondary" className="text-xs">Protegido</Badge>
                  )}
                </div>
              </Button>
              
              {!isMultiSelectMode && group.name !== 'Administração Geral' && (
                <>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className={`shrink-0 ${isMobile ? 'w-10 h-10 p-0' : 'w-11 h-11 p-0'}`}
                    onClick={() => onEditGroup(group)}
                    title="Editar grupo"
                  >
                    <Edit className={`${isMobile ? 'h-3 w-3' : 'h-4 w-4'}`} />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className={`shrink-0 ${isMobile ? 'w-10 h-10 p-0' : 'w-11 h-11 p-0'}`}
                    onClick={() => handleDeleteClick(group)}
                    title={group.is_protected ? "Grupo protegido (requer autorização)" : "Excluir grupo"}
                  >
                    <Trash className={`${isMobile ? 'h-3 w-3' : 'h-4 w-4'} text-destructive`} />
                  </Button>
                </>
              )}
            </div>
          ))}
          {groups.length === 0 && !loading && (
            <p className="text-center text-muted-foreground py-6 text-xs sm:text-sm">
              Nenhum grupo encontrado
            </p>
          )}
          {loading && (
            <p className="text-center text-muted-foreground py-6 text-xs sm:text-sm">
              Carregando grupos...
            </p>
          )}
        </div>
      </CardContent>

      <AlertDialog open={!!groupToDelete} onOpenChange={(open) => !open && setGroupToDelete(null)}>
        <AlertDialogContent className={isMobile ? 'w-[90vw] max-w-[90vw]' : ''}>
          <AlertDialogHeader>
            <AlertDialogTitle className={isMobile ? 'text-base' : ''}>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription className={isMobile ? 'text-sm' : ''}>
              Tem certeza que deseja excluir o grupo "{groupToDelete?.name}"? Os perfis do grupo também serão removidos. Esta ação não pode ser desfeita e ficará registrada na Central de Auditoria.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className={isMobile ? 'flex-col space-y-2' : ''}>
            <AlertDialogCancel className={isMobile ? 'w-full' : ''}>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmDelete}
              className={`bg-destructive hover:bg-destructive/90 ${isMobile ? 'w-full' : ''}`}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showMultiDeleteDialog} onOpenChange={setShowMultiDeleteDialog}>
        <AlertDialogContent className={isMobile ? 'w-[90vw] max-w-[90vw]' : ''}>
          <AlertDialogHeader>
            <AlertDialogTitle className={isMobile ? 'text-base' : ''}>Confirmar exclusão múltipla</AlertDialogTitle>
            <AlertDialogDescription className={isMobile ? 'text-sm' : ''}>
              Tem certeza que deseja excluir {selectedGroupIds.length} {selectedGroupIds.length === 1 ? 'grupo' : 'grupos'}? Os perfis do grupo também serão removidos. Esta ação não pode ser desfeita e ficará registrada na Central de Auditoria.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className={isMobile ? 'flex-col space-y-2' : ''}>
            <AlertDialogCancel className={isMobile ? 'w-full' : ''}>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                handleDeleteSelected();
                setShowMultiDeleteDialog(false);
              }}
              className={`bg-destructive hover:bg-destructive/90 ${isMobile ? 'w-full' : ''}`}
            >
              Excluir {selectedGroupIds.length} {selectedGroupIds.length === 1 ? 'Grupo' : 'Grupos'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
};

export default GroupsList;