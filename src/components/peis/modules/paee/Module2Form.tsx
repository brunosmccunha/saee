import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';

interface Module2FormProps {
  data: any;
  onSave: (data: any) => void;
}

export const Module2Form: React.FC<Module2FormProps> = ({ data, onSave }) => {
  const form = useForm({
    defaultValues: data || {
      autoriza_avaliacao: '',
      nome_responsavel: '',
      cpf_responsavel: '',
      grau_parentesco: '',
      data_autorizacao: '',
      assinatura: ''
    }
  });

  useEffect(() => {
    const subscription = form.watch((value) => {
      onSave(value);
    });
    return () => subscription.unsubscribe();
  }, [form.watch, onSave]);

  const formatCPF = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})/, '$1-$2')
      .replace(/(-\d{2})\d+?$/, '$1');
  };

  const autorizaAvaliacao = form.watch('autoriza_avaliacao');

  return (
    <Form {...form}>
      <div className="space-y-6">
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Este módulo registra a autorização para avaliação do estudante.
          </AlertDescription>
        </Alert>

        <FormField
          control={form.control}
          name="autoriza_avaliacao"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Autoriza a avaliação? *</FormLabel>
              <FormControl>
                <RadioGroup value={field.value} onValueChange={field.onChange}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="sim" id="sim" />
                    <Label htmlFor="sim" className="font-normal cursor-pointer">Sim</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="nao" id="nao" />
                    <Label htmlFor="nao" className="font-normal cursor-pointer">Não</Label>
                  </div>
                </RadioGroup>
              </FormControl>
            </FormItem>
          )}
        />

        {autorizaAvaliacao === 'sim' && (
          <div className="space-y-4 pt-4 border-t">
            <h3 className="font-semibold">Dados do Responsável</h3>

            <FormField
              control={form.control}
              name="nome_responsavel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome completo do responsável *</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Digite o nome completo" />
                  </FormControl>
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="cpf_responsavel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CPF *</FormLabel>
                    <FormControl>
                      <Input 
                        {...field}
                        placeholder="000.000.000-00"
                        maxLength={14}
                        onChange={(e) => field.onChange(formatCPF(e.target.value))}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="grau_parentesco"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Grau de parentesco *</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Pai">Pai</SelectItem>
                        <SelectItem value="Mãe">Mãe</SelectItem>
                        <SelectItem value="Avô">Avô</SelectItem>
                        <SelectItem value="Avó">Avó</SelectItem>
                        <SelectItem value="Tio">Tio</SelectItem>
                        <SelectItem value="Tia">Tia</SelectItem>
                        <SelectItem value="Outro">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="data_autorizacao"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data da autorização *</FormLabel>
                  <FormControl>
                    <Input {...field} type="date" />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="assinatura"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Assinatura digital (nome completo) *</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Digite o nome completo como assinatura" />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        )}

        <div className="pt-4 border-t">
          <Alert>
            <InfoIcon className="h-4 w-4" />
            <AlertDescription>
              Os dados são salvos automaticamente a cada alteração.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </Form>
  );
};
