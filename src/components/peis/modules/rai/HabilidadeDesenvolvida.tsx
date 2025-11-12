import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { ConfirmDeleteDialog } from '@/components/ui/confirm-delete-dialog';
import { useState } from 'react';

interface HabilidadeDesenvolvidaProps {
  index: number;
  value: {
    descricao: string;
    nivel: 'satisfatorio' | 'bom' | 'otimo' | '';
    observacoes: string;
  };
  onChange: (index: number, field: string, value: string) => void;
  onRemove: (index: number) => void;
  canRemove: boolean;
}

const nivelOptions = [
  { value: 'satisfatorio', label: 'Satisfatório' },
  { value: 'bom', label: 'Bom' },
  { value: 'otimo', label: 'Ótimo' }
];

export function HabilidadeDesenvolvida({
  index,
  value,
  onChange,
  onRemove,
  canRemove
}: HabilidadeDesenvolvidaProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  return (
    <Card className="relative">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Habilidade {index + 1}</CardTitle>
          {canRemove && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowDeleteDialog(true)}
              className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor={`habilidade-${index}-descricao`} className="text-sm font-medium">
            Habilidade desenvolvida:
          </Label>
          <Textarea
            id={`habilidade-${index}-descricao`}
            value={value.descricao}
            onChange={(e) => onChange(index, 'descricao', e.target.value)}
            placeholder="Descreva a habilidade desenvolvida pelo estudante..."
            rows={3}
          />
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium">Nível de aprendizado:</Label>
          <RadioGroup
            value={value.nivel}
            onValueChange={(val) => onChange(index, 'nivel', val)}
            className="flex flex-col space-y-2"
          >
            {nivelOptions.map((option) => (
              <div key={option.value} className="flex items-center space-x-2">
                <RadioGroupItem
                  value={option.value}
                  id={`habilidade-${index}-${option.value}`}
                />
                <Label
                  htmlFor={`habilidade-${index}-${option.value}`}
                  className="font-normal cursor-pointer"
                >
                  {option.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        <div className="space-y-2">
          <Label htmlFor={`habilidade-${index}-observacoes`} className="text-sm font-medium">
            Observações:
          </Label>
          <Textarea
            id={`habilidade-${index}-observacoes`}
            value={value.observacoes}
            onChange={(e) => onChange(index, 'observacoes', e.target.value)}
            placeholder="Observações adicionais sobre esta habilidade..."
            rows={2}
          />
        </div>
      </CardContent>

      <ConfirmDeleteDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={() => onRemove(index)}
        title="Excluir habilidade desenvolvida?"
        description="Esta ação removerá permanentemente esta habilidade e suas observações. Esta ação não pode ser desfeita."
      />
    </Card>
  );
}
