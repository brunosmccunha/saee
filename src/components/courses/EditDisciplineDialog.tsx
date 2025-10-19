import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Discipline } from '@/types/courseTypes';
import DisciplineTeachersManager from './DisciplineTeachersManager';

interface EditDisciplineDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  discipline: Discipline | null;
  groupId: string | null;
  onUpdate: () => void;
}

const EditDisciplineDialog: React.FC<EditDisciplineDialogProps> = ({ 
  open, 
  onOpenChange,
  discipline,
  groupId,
  onUpdate
}) => {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [active, setActive] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (discipline) {
      setName(discipline.name);
      setCode(discipline.code);
      setDescription(discipline.description || '');
      setActive(discipline.active);
    }
  }, [discipline]);

  const handleSubmit = async () => {
    if (!name.trim() || !code.trim() || !discipline) return;

    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('disciplines')
        .update({
          name,
          code,
          description: description || null,
          active
        })
        .eq('id', discipline.id);

      if (error) throw error;

      toast({
        title: "Disciplina atualizada",
        description: "Dados da disciplina atualizados com sucesso",
      });

      onUpdate();
      onOpenChange(false);
    } catch (error: any) {
      console.error('Erro ao atualizar disciplina:', error);
      toast({
        variant: "destructive",
        title: "Erro ao atualizar disciplina",
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!discipline) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Disciplina</DialogTitle>
        </DialogHeader>
        
        <Tabs defaultValue="info" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-primary/10 p-1">
            <TabsTrigger 
              value="info"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-semibold"
            >
              Informações
            </TabsTrigger>
            <TabsTrigger 
              value="teachers"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-semibold"
            >
              Docentes
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="info" className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Nome *</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Matemática I"
                />
              </div>
              <div>
                <Label htmlFor="code">Código *</Label>
                <Input
                  id="code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Ex: MAT001"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descrição da disciplina (opcional)"
                rows={3}
              />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="active"
                checked={active}
                onCheckedChange={(checked) => setActive(checked as boolean)}
              />
              <Label htmlFor="active" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Disciplina Ativa
              </Label>
            </div>
          </TabsContent>
          
          <TabsContent value="teachers" className="py-4">
            <DisciplineTeachersManager 
              disciplineId={discipline.id}
              disciplineName={discipline.name}
              groupId={groupId}
            />
          </TabsContent>
        </Tabs>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button 
            className="bg-brasil-green hover:bg-brasil-green/90"
            onClick={handleSubmit}
            disabled={isSubmitting || !name.trim() || !code.trim()}
          >
            {isSubmitting ? "Salvando..." : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditDisciplineDialog;
