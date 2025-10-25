import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';

interface Module11FormProps {
  data: any;
  onSave: (data: any) => void;
}

export const Module11Form: React.FC<Module11FormProps> = ({ data, onSave }) => {
  const form = useForm({
    defaultValues: data || {
      objetivos_educacionais: '',
      estrategias_metodologicas: '',
      recursos_necessarios: '',
      criterios_avaliacao: '',
      responsaveis_execucao: ''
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
            Plano de Ação do PEI com objetivos, estratégias e avaliação.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle>Objetivos e Metas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="objetivos_educacionais"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Objetivos Educacionais</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={4} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="estrategias_metodologicas"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Estratégias Metodológicas</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={4} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="recursos_necessarios"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Recursos Necessários</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="criterios_avaliacao"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Critérios de Avaliação</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="responsaveis_execucao"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Responsáveis pela Execução</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={2} />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>
      </div>
    </Form>
  );
};
