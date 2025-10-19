import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UserBond } from '@/types/userBonds';

interface EditBondDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bond: UserBond | null;
  onSave: (bondId: string, type: string, identifier: string) => Promise<boolean>;
  isSubmitting: boolean;
}

export const EditBondDialog: React.FC<EditBondDialogProps> = ({
  open,
  onOpenChange,
  bond,
  onSave,
  isSubmitting
}) => {
  const [type, setType] = useState('');
  const [identifier, setIdentifier] = useState('');

  useEffect(() => {
    if (bond) {
      setType(bond.type);
      setIdentifier(bond.identifier);
    }
  }, [bond]);

  const handleSubmit = async () => {
    if (!bond || !type || !identifier) return;
    
    const success = await onSave(bond.id, type, identifier);
    if (success) {
      onOpenChange(false);
    }
  };

  const getIdentifierLabel = () => {
    switch (type) {
      case 'Docente':
        return 'Matrícula SIAPE';
      case 'Estudante':
        return 'Matrícula';
      case 'Responsável':
        return 'CPF';
      default:
        return 'Identificador';
    }
  };

  if (!bond) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Editar Vínculo</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="edit-bond-type">Tipo de Vínculo</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger id="edit-bond-type">
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Docente">Docente</SelectItem>
                <SelectItem value="Estudante">Estudante</SelectItem>
                <SelectItem value="Responsável">Responsável</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-bond-identifier">{getIdentifierLabel()}</Label>
            <Input
              id="edit-bond-identifier"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={`Digite o ${getIdentifierLabel().toLowerCase()}`}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !type || !identifier}
          >
            {isSubmitting ? 'Salvando...' : 'Salvar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
