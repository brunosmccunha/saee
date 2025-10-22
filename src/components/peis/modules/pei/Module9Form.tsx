import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel, FormDescription } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';

interface Module9FormProps {
  data: any;
  onSave: (data: any) => void;
}

export const Module9Form: React.FC<Module9FormProps> = ({ data, onSave }) => {
  const form = useForm({
    defaultValues: data || {
      coordenador_nome: '',
      coordenador_cargo: '',
      professores_participantes: '',
      familia_participantes: '',
      outros_participantes: ''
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
            Identifique a equipe responsável pela elaboração e acompanhamento do PEI.
          </AlertDescription>
        </Alert>

        <div className="space-y-4 p-4 bg-muted/30 rounded-lg">
          <h3 className="font-semibold">Coordenação</h3>
          
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="coordenador_nome"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome do Coordenador</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Nome completo" />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="coordenador_cargo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cargo/Função</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Ex: Coordenador Pedagógico" />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        </div>

        <FormField
          control={form.control}
          name="professores_participantes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Professores Participantes</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  placeholder="Liste os professores que participam da elaboração e execução do PEI..."
                  rows={4}
                />
              </FormControl>
              <FormDescription>
                Inclua nome, disciplina e papel no PEI
              </FormDescription>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="familia_participantes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Participantes da Família</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  placeholder="Liste os membros da família envolvidos..."
                  rows={3}
                />
              </FormControl>
              <FormDescription>
                Responsáveis, familiares e sua relação com o estudante
              </FormDescription>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="outros_participantes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Outros Participantes</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  placeholder="Outros profissionais ou participantes..."
                  rows={3}
                />
              </FormControl>
              <FormDescription>
                Psicólogos, terapeutas, assistentes sociais, etc.
              </FormDescription>
            </FormItem>
          )}
        />
      </div>
    </Form>
  );
};
