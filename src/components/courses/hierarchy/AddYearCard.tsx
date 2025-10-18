import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus } from 'lucide-react';

interface AddYearCardProps {
  onAdd: (year: number) => Promise<void>;
  loading?: boolean;
}

export const AddYearCard: React.FC<AddYearCardProps> = ({ onAdd, loading }) => {
  const [year, setYear] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    const yearNum = parseInt(year);
    if (!yearNum || yearNum < 1 || yearNum > 10) {
      return;
    }

    setSubmitting(true);
    try {
      await onAdd(yearNum);
      setYear('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Adicionar Ano</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2">
          <div className="flex-1">
            <Label htmlFor="year" className="sr-only">Número do Ano</Label>
            <Input
              id="year"
              type="number"
              min="1"
              max="10"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="Ex: 1, 2, 3..."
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
