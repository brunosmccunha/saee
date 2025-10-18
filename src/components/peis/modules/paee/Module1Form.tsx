import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface Module1FormProps {
  data: any;
  onSave: (data: any) => void;
}

export const Module1Form: React.FC<Module1FormProps> = ({ data, onSave }) => {
  const form = useForm({
    defaultValues: data || {
      instituicao_ensino: '',
      nome_completo: '',
      escolaridade_atual: '',
      matricula: '',
      ano_ingresso: '',
      periodo_letivo_atual: '',
      situacao_academica: '',
      motivo_encaminhamento: [],
      motivo_outro: ''
    }
  });

  // Auto-save a cada mudança
  useEffect(() => {
    const subscription = form.watch((value) => {
      onSave(value);
    });
    return () => subscription.unsubscribe();
  }, [form, onSave]);

  const motivoOptions = [
    'Deficiência Física',
    'Deficiência Intelectual',
    'Baixa Visão',
    'Cegueira',
    'Visão Monocular',
    'Deficiência Auditiva',
    'Surdez',
    'Surdocegueira',
    'Transtorno do Espectro Autista — TEA',
    'Outra situação que ocasione defasagem na aprendizagem'
  ];

  return (
    <Form {...form}>
      <div className="space-y-6">
        <FormField
          control={form.control}
          name="instituicao_ensino"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Instituição de ensino *</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Nome da instituição" />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="nome_completo"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome completo do estudante *</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Nome completo" />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="escolaridade_atual"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Escolaridade atual *</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Ex: 2º ano do Ensino Médio" />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="matricula"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Matrícula *</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Número da matrícula" />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="ano_ingresso"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Ano de ingresso na Instituição *</FormLabel>
              <FormControl>
                <Input {...field} type="number" placeholder="Ex: 2023" />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="periodo_letivo_atual"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Período letivo atual *</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Ex: 2024.1" />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="situacao_academica"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Situação Acadêmica *</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Ativo">Ativo</SelectItem>
                  <SelectItem value="Trancado">Trancado</SelectItem>
                  <SelectItem value="Evadido">Evadido</SelectItem>
                  <SelectItem value="Desligado">Desligado</SelectItem>
                </SelectContent>
              </Select>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="motivo_encaminhamento"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Motivo do encaminhamento para o serviço da educação especial *</FormLabel>
              <div className="space-y-2 mt-2">
                {motivoOptions.map(option => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      checked={field.value?.includes(option)}
                      onCheckedChange={(checked) => {
                        const newValue = checked
                          ? [...(field.value || []), option]
                          : field.value?.filter((v: string) => v !== option);
                        field.onChange(newValue);
                      }}
                    />
                    <Label className="font-normal cursor-pointer">{option}</Label>
                  </div>
                ))}
              </div>
            </FormItem>
          )}
        />

        {form.watch('motivo_encaminhamento')?.includes('Outra situação que ocasione defasagem na aprendizagem') && (
          <FormField
            control={form.control}
            name="motivo_outro"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Especifique a outra situação *</FormLabel>
                <FormControl>
                  <Textarea 
                    {...field}
                    placeholder="Descreva a situação..."
                    rows={3}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        )}

        <div className="pt-4 border-t text-sm text-muted-foreground">
          ℹ️ Os dados são salvos automaticamente a cada alteração.
        </div>
      </div>
    </Form>
  );
};
