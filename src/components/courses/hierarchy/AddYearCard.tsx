import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface AddYearCardProps {
  onAdd: (year: number) => Promise<void>;
  loading?: boolean;
}

export const AddYearCard: React.FC<AddYearCardProps> = ({ onAdd, loading }) => {
  const [year, setYear] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    const yearNum = parseInt(year);
    
    if (!yearNum || isNaN(yearNum)) {
      toast({
        variant: "destructive",
        title: "Ano inválido",
        description: "Por favor, insira um ano válido",
      });
      return;
    }
    
    if (yearNum < 2020 || yearNum > 2099) {
      toast({
        variant: "destructive",
        title: "Ano fora do intervalo",
        description: "O ano deve estar entre 2020 e 2099",
      });
      return;
    }

    setSubmitting(true);
    try {
      await onAdd(yearNum);
      setYear('');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao adicionar ano",
        description: error.message || "Não foi possível adicionar o ano",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Adicionar Ano Letivo</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2">
          <div className="flex-1">
            <Label htmlFor="year" className="sr-only">Ano Letivo</Label>
            <Input
              id="year"
              type="number"
              min="2020"
              max="2099"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="Ex: 2024, 2025, 2026..."
              disabled={loading || submitting}
            />
          </div>
          <Button 
            onClick={handleSubmit} 
            disabled={!year || loading || submitting}
          >
            <Plus className="h-4 w-4 mr-2" />
            Adicionar
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
