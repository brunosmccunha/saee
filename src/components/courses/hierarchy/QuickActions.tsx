import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Pencil, Trash, Power, PowerOff, Settings } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';
import { ConfirmDeleteDialog } from '@/components/ui/confirm-delete-dialog';

interface QuickActionsProps {
  onAdd?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onToggle?: () => void;
  onManage?: () => void;
  active?: boolean;
  compact?: boolean;
  addLabel?: string;
  deleteTitle?: string;
  deleteDescription?: string;
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  onAdd,
  onEdit,
  onDelete,
  onToggle,
  onManage,
  active = true,
  compact = false,
  addLabel,
  deleteTitle,
  deleteDescription,
}) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  const handleDeleteClick = () => {
    if (onDelete) {
      setShowDeleteConfirm(true);
    }
  };
  
  const handleConfirmDelete = () => {
    if (onDelete) {
      onDelete();
    }
  };
  if (compact) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {onAdd && (
            <DropdownMenuItem onClick={onAdd}>
              <Plus className="h-4 w-4 mr-2" />
              Adicionar
            </DropdownMenuItem>
          )}
          {onEdit && (
            <DropdownMenuItem onClick={onEdit}>
              <Pencil className="h-4 w-4 mr-2" />
              Editar
            </DropdownMenuItem>
          )}
          {onManage && (
            <DropdownMenuItem onClick={onManage}>
              <Settings className="h-4 w-4 mr-2" />
              Gerenciar
            </DropdownMenuItem>
          )}
          {onToggle && (
            <DropdownMenuItem onClick={onToggle}>
              {active ? (
                <>
                  <PowerOff className="h-4 w-4 mr-2" />
                  Desativar
                </>
              ) : (
                <>
                  <Power className="h-4 w-4 mr-2" />
                  Ativar
                </>
              )}
            </DropdownMenuItem>
          )}
          {onDelete && (
            <DropdownMenuItem onClick={handleDeleteClick} className="text-destructive">
              <Trash className="h-4 w-4 mr-2" />
              Excluir
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <div className="flex items-center gap-1">
          {onAdd && (
            <Button variant="outline" size="sm" onClick={onAdd}>
              <Plus className="h-4 w-4 mr-2" />
              {addLabel || 'Adicionar'}
            </Button>
          )}
      {onEdit && (
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onEdit}>
          <Pencil className="h-4 w-4" />
        </Button>
      )}
      {onManage && (
        <Button variant="ghost" size="sm" onClick={onManage}>
          <Settings className="h-4 w-4 mr-2" />
          Gerenciar Disciplinas
        </Button>
      )}
      {onToggle && (
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onToggle}>
          {active ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
        </Button>
      )}
      {onDelete && (
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleDeleteClick}>
          <Trash className="h-4 w-4 text-destructive" />
        </Button>
      )}
      
      <ConfirmDeleteDialog
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
        onConfirm={handleConfirmDelete}
        title={deleteTitle}
        description={deleteDescription}
      />
    </div>
  );
};
