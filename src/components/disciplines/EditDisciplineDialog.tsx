
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Discipline } from '@/hooks/useDisciplines';
import { useIsMobile } from '@/hooks/use-mobile';

interface EditDisciplineDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  discipline: Discipline | null;
  onSave: (data: { name: string; code: string; description?: string }) => Promise<boolean>;
  isSubmitting: boolean;
}

export const EditDisciplineDialog: React.FC<EditDisciplineDialogProps> = ({
  open,
  onOpenChange,
  discipline,
  onSave,
  isSubmitting
}) => {
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
  });
  const isMobile = useIsMobile();

  useEffect(() => {
    if (discipline) {
      setFormData({
        name: discipline.name,
        code: discipline.code,
        description: discipline.description || '',
      });
    }
  }, [discipline]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!discipline) return;
    
    const success = await onSave({
      name: formData.name,
      code: formData.code,
      description: formData.description || undefined
    });
    
    if (success) {
      onOpenChange(false);
    }
  };

  if (!discipline) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`${isMobile ? 'w-[95vw] max-w-[95vw] max-h-[90vh]' : 'sm:max-w-md'}`}>
        <DialogHeader>
          <DialogTitle className={isMobile ? 'text-base' : 'text-lg'}>Editar Disciplina</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="name" className={isMobile ? 'text-sm' : ''}>Nome da Disciplina</Label>
            <Input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className={isMobile ? 'text-sm' : ''}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="code" className={isMobile ? 'text-sm' : ''}>Código</Label>
            <Input
              id="code"
              name="code"
              value={formData.code}
              onChange={handleInputChange}
              className={isMobile ? 'text-sm' : ''}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className={isMobile ? 'text-sm' : ''}>Descrição (opcional)</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              className={isMobile ? 'text-sm' : ''}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter className={isMobile ? 'flex-col space-y-2' : ''}>
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
            className={isMobile ? 'w-full' : ''}
          >
            Cancelar
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={isSubmitting || !formData.name.trim() || !formData.code.trim()}
            className={`bg-brasil-green hover:bg-brasil-green/90 ${isMobile ? 'w-full' : ''}`}
          >
            {isSubmitting ? "Salvando..." : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
