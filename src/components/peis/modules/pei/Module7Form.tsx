import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel, FormDescription } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';

interface Module7FormProps {
  data: any;
  onSave: (data: any) => void;
}

export const Module7Form: React.FC<Module7FormProps> = ({ data, onSave }) => {
  const form = useForm({
    defaultValues: data || {
      data_elaboracao: '',
      data_revisao: '',
      periodo_vigencia: '',
      participantes: '',
      metodologia_aplicada: ''
    }
  });

  useEffect(() => {
    if (data) {
      Object.keys(data).forEach((key) => {
        form.setValue(key as any, data[key]);
      });
    }
  }, [data, form]);

  useEffect(() => {
    const subscription = form.watch((value) => {
      onSave(value);
    });
    return () => subscription.unsubscribe();
  }, [form.watch, onSave]);

  return (
    <Form {...form}>
      <div className="space-y-6">
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Defina as etapas e cronograma para elaboração do PEI. Os dados são salvos automaticamente.
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="data_elaboracao"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Data de Elaboração</FormLabel>
                <FormControl>
                  <Input {...field} type="date" />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="data_revisao"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Data de Revisão</FormLabel>
                <FormControl>
                  <Input {...field} type="date" />
                </FormControl>
                <FormDescription>
                  Quando o PEI será revisado
                </FormDescription>
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="periodo_vigencia"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Período de Vigência</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Ex: 2024/1 ou 1º semestre de 2024" />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="participantes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Participantes da Elaboração</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  placeholder="Liste os participantes que contribuíram na elaboração do PEI..."
                  rows={4}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="metodologia_aplicada"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Metodologia Aplicada</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  placeholder="Descreva a metodologia utilizada para elaboração do PEI..."
                  rows={5}
                />
              </FormControl>
            </FormItem>
          )}
        />
      </div>
    </Form>
  );
};
