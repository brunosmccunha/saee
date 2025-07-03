
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Discipline } from '@/hooks/useDisciplines';

interface DisciplineFormProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: { name: string; code: string; description?: string }) => Promise<boolean>;
  discipline?: Discipline | null;
  isSubmitting?: boolean;
}

export const DisciplineForm: React.FC<DisciplineFormProps> = ({
  isOpen,
  onOpenChange,
  onSubmit,
  discipline,
  isSubmitting = false
}) => {
  const [formData, setFormData] = useState({
    name: discipline?.name || '',
    code: discipline?.code || '',
    description: discipline?.description || ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const success = await onSubmit({
      name: formData.name.trim(),
      code: formData.code.trim(),
      description: formData.description.trim() || undefined
    });

    if (success) {
      setFormData({ name: '', code: '', description: '' });
      onOpenChange(false);
    }
  };

  const handleClose = () => {
    setFormData({ name: '', code: '', description: '' });
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {discipline ? 'Editar Disciplina' : 'Nova Disciplina'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome da Disciplina *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Ex: Algoritmos e Estruturas de Dados"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="code">Código *</Label>
            <Input
              id="code"
              value={formData.code}
              onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value }))}
              placeholder="Ex: AED001"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Descrição opcional da disciplina"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting || !formData.name.trim() || !formData.code.trim()}
              className="bg-brasil-green hover:bg-brasil-green/90"
            >
              {isSubmitting ? 'Salvando...' : discipline ? 'Atualizar' : 'Criar'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
