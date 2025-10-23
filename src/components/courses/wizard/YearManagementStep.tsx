import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Trash2, Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Year {
  id: string;
  year: number;
  active: boolean;
}

interface YearManagementStepProps {
  courseId: string;
  years: Year[];
  onAddYear: (courseId: string, year: number) => Promise<void>;
  onRemoveYear: (yearId: string) => Promise<boolean>;
  onToggleYearStatus: (yearId: string, active: boolean) => Promise<void>;
  onRefresh: () => void;
}

export function YearManagementStep({ 
  courseId, 
  years, 
  onAddYear, 
  onRemoveYear, 
  onToggleYearStatus,
  onRefresh 
}: YearManagementStepProps) {
  const [selectedYear, setSelectedYear] = useState<number>(1);
  const [adding, setAdding] = useState(false);
  const { toast } = useToast();

  const availableYears = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(
    y => !years.some(year => year.year === y)
  );

  const handleAddYear = async () => {
    if (!selectedYear) return;
    
    try {
      setAdding(true);
      await onAddYear(courseId, selectedYear);
      toast({ title: `${selectedYear}º Ano adicionado com sucesso!` });
      setSelectedYear(availableYears.length > 1 ? availableYears[1] : availableYears[0]);
      onRefresh();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao adicionar ano',
        description: error.message
      });
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveYear = async (yearId: string) => {
    try {
      await onRemoveYear(yearId);
      toast({ title: 'Ano removido com sucesso!' });
      onRefresh();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao remover ano',
        description: error.message
      });
    }
  };

  const handleToggleStatus = async (yearId: string, currentStatus: boolean) => {
    try {
      await onToggleYearStatus(yearId, !currentStatus);
      toast({ title: `Ano ${!currentStatus ? 'ativado' : 'desativado'} com sucesso!` });
      onRefresh();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao atualizar status',
        description: error.message
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="border rounded-lg p-4 bg-muted/30">
        <h3 className="font-semibold mb-4">Adicionar Novo Ano</h3>
        <div className="flex gap-3">
          <Select 
            value={selectedYear?.toString()} 
            onValueChange={(v) => setSelectedYear(parseInt(v))}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              {availableYears.map(y => (
                <SelectItem key={y} value={y.toString()}>
                  {y}º Ano
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button 
            onClick={handleAddYear} 
            disabled={adding || availableYears.length === 0}
          >
            {adding ? 'Adicionando...' : '+ Adicionar'}
          </Button>
        </div>
        {availableYears.length === 0 && (
          <p className="text-sm text-muted-foreground mt-2">
            Todos os anos já foram adicionados.
          </p>
        )}
      </div>

      <div>
        <h3 className="font-semibold mb-4">Anos Cadastrados</h3>
        <div className="space-y-2">
          {years.length === 0 ? (
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                Nenhum ano cadastrado. Adicione o primeiro ano para continuar.
              </AlertDescription>
            </Alert>
          ) : (
            years
              .sort((a, b) => a.year - b.year)
              .map(year => (
                <div 
                  key={year.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-medium">{year.year}º Ano</span>
                    <Badge variant={year.active ? 'default' : 'secondary'}>
                      {year.active ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleStatus(year.id, year.active)}
                    >
                      {year.active ? 'Desativar' : 'Ativar'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRemoveYear(year.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))
          )}
        </div>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          Anos inativos não aparecem na seleção de semestres.
        </AlertDescription>
      </Alert>
    </div>
  );
}
