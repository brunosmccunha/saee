import React, { useEffect, useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { FormField } from '@/components/ui/form';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Module8FormProps {
  data: any;
  onSave: (data: any) => void;
  peiId: string;
}

export const Module8Form: React.FC<Module8FormProps> = ({ data, onSave, peiId }) => {
  const [disciplines, setDisciplines] = useState<any[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<string>("");
  const { toast } = useToast();

  const form = useForm({
    defaultValues: data || {
      disciplinas_selecionadas: []
    }
  });

  // Re-hidratar form quando data mudar
  useEffect(() => {
    if (data && Object.keys(data).length > 0) {
      console.log('[Module8] Resetting form with data:', data);
      form.reset(data);
    }
  }, [data]); // Remover 'form' das dependências para evitar loop

  // Auto-save quando form mudar
  useEffect(() => {
    const subscription = form.watch((value) => {
      onSave(value);
    });
    return () => subscription.unsubscribe();
  }, [form.watch, onSave]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // @ts-ignore - Evitar erro de inferência de tipo profunda do Supabase
        const { data: peiData } = await supabase.from('peis').select('course_id').eq('id', peiId).single();
        if (!peiData?.course_id) return;

        // @ts-ignore - Evitar erro de inferência de tipo profunda do Supabase
        const { data: cds } = await supabase.from('course_disciplines').select('id, discipline_id, course_period_id').eq('course_id', peiData.course_id);
        if (!cds) return;

        const disciplineIds = [...new Set(cds.map((cd: any) => cd.discipline_id).filter(Boolean))] as string[];
        const periodIds = [...new Set(cds.map((cd: any) => cd.course_period_id).filter(Boolean))] as string[];

        // @ts-ignore - Evitar erro de inferência de tipo profunda do Supabase
        const [{ data: discs }, { data: periods }] = await Promise.all([
          supabase.from('disciplines').select('id, name').in('id', disciplineIds),
          supabase.from('course_periods').select('id, period_number, period_type').in('id', periodIds)
        ]);

        setDisciplines(cds.map((cd: any) => ({
          ...cd,
          discipline: discs?.find((d: any) => d.id === cd.discipline_id),
          period: periods?.find((p: any) => p.id === cd.course_period_id)
        })));
      } catch (error: any) {
        toast({ variant: "destructive", title: "Erro", description: error.message });
      }
    };
    fetchData();
  }, [peiId, toast]);

  const periods = Array.from(new Set(disciplines.map(cd => cd.period?.period_number))).filter(Boolean).sort((a, b) => (a as number) - (b as number));
  const filteredDisciplines = selectedPeriod ? disciplines.filter(cd => cd.period?.period_number?.toString() === selectedPeriod) : disciplines;
  const selectedDisciplines = form.watch('disciplinas_selecionadas') || [];

  return (
    <FormProvider {...form}>
      <form onSubmit={(e) => e.preventDefault()}>
        <div className="space-y-6">
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Selecione as disciplinas que necessitam de adaptação curricular para este estudante.
          </AlertDescription>
        </Alert>

        {selectedDisciplines.length > 0 && (
          <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
            <CardHeader>
              <CardTitle className="text-lg">Disciplinas Selecionadas ({selectedDisciplines.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {disciplines.filter(cd => selectedDisciplines.includes(cd.discipline_id)).map(cd => (
                  <div key={cd.id} className="p-3 bg-white dark:bg-gray-900 rounded-lg border">
                    <p className="font-medium">{cd.discipline?.name}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Selecionar Período</CardTitle>
          </CardHeader>
          <CardContent>
            <Select 
              value={selectedPeriod} 
              onValueChange={(value) => {
                console.log('[Module8] Period selected:', value);
                setSelectedPeriod(value);
              }}
            >
              <SelectTrigger><SelectValue placeholder="Selecione um período" /></SelectTrigger>
              <SelectContent>
                {periods.map((num: any) => (
                  <SelectItem key={num} value={String(num)}>{num}º Período</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {selectedPeriod && filteredDisciplines.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Disciplinas do {selectedPeriod}º Período</CardTitle>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="disciplinas_selecionadas"
                render={({ field }) => (
                  <div className="grid gap-3">
                    {filteredDisciplines.map(cd => (
                      <div key={cd.id} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-accent">
                        <Checkbox
                          checked={field.value?.includes(cd.discipline_id)}
                          onCheckedChange={(checked) => {
                            const disciplineId = cd.discipline_id;
                            const newValue = checked
                              ? [...(field.value || []), disciplineId]
                              : (field.value || []).filter((id: string) => id !== disciplineId);
                            
                            console.log('[Module8] Discipline toggled:', cd.discipline?.name, disciplineId);
                            console.log('[Module8] New selected IDs:', newValue);
                            
                            field.onChange(newValue);
                          }}
                        />
                        <p className="font-medium">{cd.discipline?.name}</p>
                      </div>
                    ))}
                  </div>
                )}
              />
            </CardContent>
        </Card>
        )}
      </div>
      </form>
    </FormProvider>
  );
};