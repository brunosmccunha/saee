
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useIsMobile } from '@/hooks/use-mobile';

interface PEIFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: PEIFormData) => Promise<boolean>;
  initialData?: PEIFormData;
  mode: 'create' | 'edit';
}

export interface PEIFormData {
  studentName: string;
  matriculation: string;
  course: string;
  description: string;
  objectives: string;
  adaptations: string;
  evaluationMethods: string;
}

export const PEIForm: React.FC<PEIFormProps> = ({
  open,
  onOpenChange,
  onSubmit,
  initialData,
  mode
}) => {
  const isMobile = useIsMobile();
  const [formData, setFormData] = useState<PEIFormData>(
    initialData || {
      studentName: '',
      matriculation: '',
      course: '',
      description: '',
      objectives: '',
      adaptations: '',
      evaluationMethods: ''
    }
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.studentName.trim() || !formData.matriculation.trim()) {
      toast({
        variant: "destructive",
        title: "Campos obrigatórios",
        description: "Nome do estudante e matrícula são obrigatórios.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const success = await onSubmit(formData);
      if (success) {
        onOpenChange(false);
        if (mode === 'create') {
          setFormData({
            studentName: '',
            matriculation: '',
            course: '',
            description: '',
            objectives: '',
            adaptations: '',
            evaluationMethods: ''
          });
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: keyof PEIFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className={isMobile ? 'text-base' : 'text-lg'}>
            {mode === 'create' ? 'Criar Novo PEI' : 'Editar PEI'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="studentName" className={isMobile ? 'text-sm' : ''}>Nome do Estudante *</Label>
              <Input
                id="studentName"
                value={formData.studentName}
                onChange={(e) => handleChange('studentName', e.target.value)}
                placeholder="Digite o nome do estudante"
                className={isMobile ? 'text-sm' : ''}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="matriculation" className={isMobile ? 'text-sm' : ''}>Matrícula *</Label>
              <Input
                id="matriculation"
                value={formData.matriculation}
                onChange={(e) => handleChange('matriculation', e.target.value)}
                placeholder="Digite a matrícula"
                className={isMobile ? 'text-sm' : ''}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="course">Curso</Label>
            <Input
              id="course"
              value={formData.course}
              onChange={(e) => handleChange('course', e.target.value)}
              placeholder="Digite o curso"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição do Caso</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Descreva o caso do estudante"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="objectives">Objetivos Educacionais</Label>
            <Textarea
              id="objectives"
              value={formData.objectives}
              onChange={(e) => handleChange('objectives', e.target.value)}
              placeholder="Liste os objetivos educacionais"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="adaptations">Adaptações Necessárias</Label>
            <Textarea
              id="adaptations"
              value={formData.adaptations}
              onChange={(e) => handleChange('adaptations', e.target.value)}
              placeholder="Descreva as adaptações necessárias"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="evaluationMethods">Métodos de Avaliação</Label>
            <Textarea
              id="evaluationMethods"
              value={formData.evaluationMethods}
              onChange={(e) => handleChange('evaluationMethods', e.target.value)}
              placeholder="Descreva os métodos de avaliação"
              rows={3}
            />
          </div>

          <DialogFooter className={isMobile ? 'flex-col gap-2' : ''}>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)} 
              disabled={isSubmitting}
              className={isMobile ? 'w-full' : ''}
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              className={`bg-brasil-green hover:bg-brasil-green/90 ${isMobile ? 'w-full' : ''}`}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Salvando..." : (mode === 'create' ? 'Criar PEI' : 'Salvar Alterações')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
