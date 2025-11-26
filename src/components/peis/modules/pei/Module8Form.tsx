import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormField } from '@/components/ui/form';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { usePEIDisciplineRemoval } from '@/hooks/usePEIDisciplineRemoval';
import { ConfirmDisciplineRemovalDialog } from '@/components/peis/ConfirmDisciplineRemovalDialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

interface Module8FormProps {
  data: any;
  onSave: (data: any) => void;
  peiId: string;
}

const defaultValues = {
  disciplinas_selecionadas: []
};

export const Module8Form: React.FC<Module8FormProps> = ({ data, onSave, peiId }) => {
  const [disciplines, setDisciplines] = useState<any[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<string>("");
  const [disciplineToRemove, setDisciplineToRemove] = useState<{id: string, name: string} | null>(null);
  const [savedDisciplineIds, setSavedDisciplineIds] = useState<string[]>([]);
  const [pendingRemoval, setPendingRemoval] = useState<any[]>([]);
  const [removalReason, setRemovalReason] = useState('');
  const [removalDialogOpen, setRemovalDialogOpen] = useState(false);
  const { toast } = useToast();
  const { checkPEARAIBeforeRemoval, checking } = usePEIDisciplineRemoval();

  const form = useForm({
    defaultValues: data || defaultValues
  });

  // Sincronizar form quando data mudar
  useEffect(() => {
    form.reset(data && Object.keys(data).length > 0 ? data : defaultValues);
  }, [data, form]);

  // Notificar o componente pai sobre mudanças (não salva automaticamente)
  useEffect(() => {
    const subscription = form.watch((value) => {
      onSave(value);
    });
    return () => subscription.unsubscribe();
  }, [form, onSave]);

  // Debug: verificar dados carregados
  useEffect(() => {
    console.log('[Module8] Props data:', data);
    console.log('[Module8] Form values:', form.getValues());
  }, [data]);

  // Buscar disciplinas já salvas no banco
  useEffect(() => {
    const fetchSavedDisciplines = async () => {
      if (!peiId) return;
      const { data } = await supabase
        .from('pei_disciplines')
        .select('discipline_id')
        .eq('pei_id', peiId);
      setSavedDisciplineIds(data?.map(d => d.discipline_id) || []);
    };
    fetchSavedDisciplines();
  }, [peiId]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // @ts-ignore - Evitar erro de inferência de tipo profunda do Supabase
        const { data: peiData } = await supabase.from('peis').select('course_id').eq('id', peiId).single();
        console.log('[Module8] PEI Course ID:', peiData?.course_id);
        if (!peiData?.course_id) return;

        // @ts-ignore - Evitar erro de inferência de tipo profunda do Supabase
        const { data: cds } = await supabase
          .from('course_disciplines')
          .select(`
            id, 
            discipline_id, 
            course_period_id,
            course_periods!inner(
              id,
              course_id,
              period_number,
              period_type
            )
          `)
          .eq('course_periods.course_id', peiData.course_id)
          .eq('active', true);
        
        console.log('[Module8] Course disciplines fetched:', cds?.length || 0);
        console.log('[Module8] Raw course_disciplines:', cds);
        
        if (!cds) return;

        const disciplineIds = [...new Set(cds.map((cd: any) => cd.discipline_id).filter(Boolean))] as string[];

        // @ts-ignore - Evitar erro de inferência de tipo profunda do Supabase
        const { data: discs } = await supabase
          .from('disciplines')
          .select('id, name')
          .in('id', disciplineIds);

        const mappedDisciplines = cds.map((cd: any) => ({
          id: cd.id,
          discipline_id: cd.discipline_id,
          course_period_id: cd.course_period_id,
          discipline: discs?.find((d: any) => d.id === cd.discipline_id),
          period: {
            id: cd.course_periods.id,
            period_number: cd.course_periods.period_number,
            period_type: cd.course_periods.period_type
          }
        }));

        setDisciplines(mappedDisciplines);
        console.log('[Module8] Disciplines array:', mappedDisciplines);
        console.log('[Module8] Periods extracted:', Array.from(new Set(mappedDisciplines.map(cd => cd.period?.period_number))));
      } catch (error: any) {
        console.error('[Module8] Error fetching data:', error);
        toast({ variant: "destructive", title: "Erro", description: error.message });
      }
    };
    fetchData();
  }, [peiId, toast]);

  // Handler para verificar PEA/RAI antes de remover
  const handleDisciplineToggle = async (disciplineId: string, checked: boolean) => {
    // Se está DESMarcando uma disciplina JÁ SALVA no banco
    if (!checked && savedDisciplineIds.includes(disciplineId)) {
      const removalInfo = await checkPEARAIBeforeRemoval(peiId, [disciplineId]);
      
      // Se tem PEA ou RAI, mostrar dialog com justificativa
      if (removalInfo.length > 0 && (removalInfo[0].hasPEA || removalInfo[0].hasRAI)) {
        setPendingRemoval(removalInfo);
        setRemovalDialogOpen(true);
        return; // Não remove ainda - aguarda confirmação
      }
    }
    
    // Se não tem PEA/RAI ou é disciplina nova, pode alterar direto
    const currentSelected = form.getValues('disciplinas_selecionadas') || [];
    const newValue = checked
      ? [...currentSelected, disciplineId]
      : currentSelected.filter((id: string) => id !== disciplineId);
    
    form.setValue('disciplinas_selecionadas', newValue);
  };

  // Handler para confirmar remoção no dialog
  const handleConfirmRemoval = () => {
    const idsToRemove = pendingRemoval.map(p => p.disciplineId);
    const currentSelected = form.getValues('disciplinas_selecionadas') || [];
    const newValue = currentSelected.filter((id: string) => !idsToRemove.includes(id));
    form.setValue('disciplinas_selecionadas', newValue);
    
    // Salvar motivo da remoção no form para enviar ao backend
    form.setValue('removal_reason', removalReason);
    
    // Limpar estado
    setRemovalDialogOpen(false);
    setRemovalReason('');
    setPendingRemoval([]);
  };

  const periods = Array.from(new Set(disciplines.map(cd => cd.period?.period_number))).filter(Boolean).sort((a, b) => (a as number) - (b as number));
  const filteredDisciplines = selectedPeriod ? disciplines.filter(cd => cd.period?.period_number?.toString() === selectedPeriod) : disciplines;
  const selectedDisciplines = form.watch('disciplinas_selecionadas') || [];

  return (
    <Form {...form}>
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
              <CardTitle className="text-lg">
                Disciplinas Selecionadas ({selectedDisciplines.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {disciplines
                  .filter(cd => selectedDisciplines.includes(cd.discipline_id))
                  .map(cd => (
                    <div 
                      key={cd.id} 
                      className="flex items-center justify-between p-3 bg-white dark:bg-gray-900 rounded-lg border"
                    >
                      <div className="flex-1">
                        <p className="font-medium">{cd.discipline?.name}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {cd.period?.period_number}º Período
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={async () => {
                          const disciplineId = cd.discipline_id;
                          
                          if (savedDisciplineIds.includes(disciplineId)) {
                            const removalInfo = await checkPEARAIBeforeRemoval(peiId, [disciplineId]);
                            
                            if (removalInfo.length > 0 && (removalInfo[0].hasPEA || removalInfo[0].hasRAI)) {
                              setPendingRemoval(removalInfo);
                              setRemovalDialogOpen(true);
                              return;
                            }
                          }
                          
                          // Se não tem PEA/RAI, remover direto
                          setDisciplineToRemove({
                            id: disciplineId,
                            name: cd.discipline?.name || 'esta disciplina'
                          });
                        }}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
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
                          onCheckedChange={(checked) => 
                            handleDisciplineToggle(cd.discipline_id, checked as boolean)
                          }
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

      <AlertDialog 
        open={!!disciplineToRemove} 
        onOpenChange={(open) => !open && setDisciplineToRemove(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar remoção</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover <strong>{disciplineToRemove?.name}</strong> da lista de disciplinas selecionadas para adaptação curricular?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (disciplineToRemove) {
                  const newValue = selectedDisciplines.filter(
                    (id: string) => id !== disciplineToRemove.id
                  );
                  form.setValue('disciplinas_selecionadas', newValue);
                  console.log('[Module8] Discipline removed:', disciplineToRemove.name);
                  setDisciplineToRemove(null);
                }
              }}
              className="bg-destructive hover:bg-destructive/90"
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ConfirmDisciplineRemovalDialog
        open={removalDialogOpen}
        onOpenChange={setRemovalDialogOpen}
        disciplines={pendingRemoval}
        removalReason={removalReason}
        onRemovalReasonChange={setRemovalReason}
        onConfirm={handleConfirmRemoval}
        loading={checking}
      />
    </Form>
  );
};