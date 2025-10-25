
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Group } from '@/types/permissionGroups';

interface GroupFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (name: string) => Promise<void>;
  onSubmitMultiple?: (names: string[]) => Promise<void>;
  group?: Group | null;
}

const GroupForm: React.FC<GroupFormProps> = ({ open, onOpenChange, onSubmit, onSubmitMultiple, group }) => {
  const [name, setName] = useState('');
  const [bulkNames, setBulkNames] = useState('');
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (group) {
      setName(group.name);
      setIsBulkMode(false);
    } else {
      setName('');
      setBulkNames('');
    }
  }, [group, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isBulkMode && onSubmitMultiple) {
      const names = bulkNames
        .split('\n')
        .map(n => n.trim())
        .filter(n => n.length > 0);
      
      if (names.length === 0) return;
      
      setIsSubmitting(true);
      try {
        await onSubmitMultiple(names);
        setBulkNames('');
        onOpenChange(false);
      } finally {
        setIsSubmitting(false);
      }
    } else {
      if (!name.trim()) return;
      
      setIsSubmitting(true);
      try {
        await onSubmit(name.trim());
        setName('');
        onOpenChange(false);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{group ? 'Editar Grupo' : 'Adicionar Grupo'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            {!group && onSubmitMultiple && (
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="bulk-mode"
                  checked={isBulkMode}
                  onCheckedChange={(checked) => setIsBulkMode(checked as boolean)}
                />
                <Label htmlFor="bulk-mode" className="text-sm cursor-pointer">
                  Criar múltiplos grupos (um por linha)
                </Label>
              </div>
            )}
            
            {isBulkMode ? (
              <div className="space-y-2">
                <Label htmlFor="bulk-names">Nomes dos Grupos</Label>
                <Textarea
                  id="bulk-names"
                  value={bulkNames}
                  onChange={(e) => setBulkNames(e.target.value)}
                  placeholder="Digite um nome por linha&#10;Exemplo:&#10;Grupo A&#10;Grupo B&#10;Grupo C"
                  rows={8}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Digite um nome de grupo por linha
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="name">Nome do Grupo *</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Digite o nome do grupo"
                  required
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" type="button" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button 
              type="submit"
              className="bg-brasil-green hover:bg-brasil-green/90"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Salvando..." : group ? 'Salvar' : isBulkMode ? 'Criar Grupos' : 'Criar'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default GroupForm;
