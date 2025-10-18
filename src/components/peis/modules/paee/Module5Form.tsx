import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';

interface Module5FormProps {
  data: any;
  onSave: (data: any) => void;
}

export const Module5Form: React.FC<Module5FormProps> = ({ data, onSave }) => {
  const form = useForm({
    defaultValues: data || {
      frequentou_creche: '',
      creche_instituicao: '',
      creche_periodo_inicio: '',
      creche_periodo_fim: '',
      frequentou_preescola: '',
      preescola_instituicao: '',
      preescola_periodo_inicio: '',
      preescola_periodo_fim: '',
      ja_reprovou: '',
      reprovou_quantas_vezes: '',
      reprovou_serie_ano: '',
      recebeu_aee: '',
      aee_onde: '',
      aee_periodo: '',
      possui_diagnostico: '',
      diagnostico_descricao: '',
      observacoes_familia: ''
    }
  });

  useEffect(() => {
    const subscription = form.watch((value) => {
      onSave(value);
    });
    return () => subscription.unsubscribe();
  }, [form.watch, onSave]);

  const frequentouCreche = form.watch('frequentou_creche');
  const frequentouPreescola = form.watch('frequentou_preescola');
  const jaReprovou = form.watch('ja_reprovou');
  const recebeuAee = form.watch('recebeu_aee');
  const possuiDiagnostico = form.watch('possui_diagnostico');

  return (
    <Form {...form}>
      <div className="space-y-6">
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Informações sobre a escolarização prévia do estudante.
          </AlertDescription>
        </Alert>

        <div className="space-y-6 pt-2">
          <div className="pb-4 border-b">
            <FormField
              control={form.control}
              name="frequentou_creche"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Frequentou creche? *</FormLabel>
                  <FormControl>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sim" id="creche-sim" />
                        <Label htmlFor="creche-sim" className="font-normal cursor-pointer">Sim</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="nao" id="creche-nao" />
                        <Label htmlFor="creche-nao" className="font-normal cursor-pointer">Não</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />

            {frequentouCreche === 'sim' && (
              <div className="mt-4 space-y-4 pl-6 border-l-2">
                <FormField
                  control={form.control}
                  name="creche_instituicao"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome da instituição</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Digite o nome da creche" />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="creche_periodo_inicio"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Período (de)</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" placeholder="Ex: 2015" />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="creche_periodo_fim"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Período (até)</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" placeholder="Ex: 2018" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="pb-4 border-b">
            <FormField
              control={form.control}
              name="frequentou_preescola"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Frequentou pré-escola? *</FormLabel>
                  <FormControl>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sim" id="preescola-sim" />
                        <Label htmlFor="preescola-sim" className="font-normal cursor-pointer">Sim</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="nao" id="preescola-nao" />
                        <Label htmlFor="preescola-nao" className="font-normal cursor-pointer">Não</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />

            {frequentouPreescola === 'sim' && (
              <div className="mt-4 space-y-4 pl-6 border-l-2">
                <FormField
                  control={form.control}
                  name="preescola_instituicao"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome da instituição</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Digite o nome da pré-escola" />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="preescola_periodo_inicio"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Período (de)</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" placeholder="Ex: 2018" />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="preescola_periodo_fim"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Período (até)</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" placeholder="Ex: 2020" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="pb-4 border-b">
            <FormField
              control={form.control}
              name="ja_reprovou"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Já reprovou alguma vez? *</FormLabel>
                  <FormControl>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sim" id="reprovou-sim" />
                        <Label htmlFor="reprovou-sim" className="font-normal cursor-pointer">Sim</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="nao" id="reprovou-nao" />
                        <Label htmlFor="reprovou-nao" className="font-normal cursor-pointer">Não</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />

            {jaReprovou === 'sim' && (
              <div className="mt-4 space-y-4 pl-6 border-l-2">
                <FormField
                  control={form.control}
                  name="reprovou_quantas_vezes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantas vezes?</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" placeholder="Ex: 2" />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="reprovou_serie_ano"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Em que série/ano?</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Ex: 5º ano, 1º ano do Ensino Médio" />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            )}
          </div>

          <div className="pb-4 border-b">
            <FormField
              control={form.control}
              name="recebeu_aee"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Recebeu atendimento educacional especializado antes? *</FormLabel>
                  <FormControl>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sim" id="aee-sim" />
                        <Label htmlFor="aee-sim" className="font-normal cursor-pointer">Sim</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="nao" id="aee-nao" />
                        <Label htmlFor="aee-nao" className="font-normal cursor-pointer">Não</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />

            {recebeuAee === 'sim' && (
              <div className="mt-4 space-y-4 pl-6 border-l-2">
                <FormField
                  control={form.control}
                  name="aee_onde"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Onde?</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Nome da instituição ou local" />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="aee_periodo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Por quanto tempo?</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Ex: 2 anos, 6 meses" />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            )}
          </div>

          <div className="pb-4 border-b">
            <FormField
              control={form.control}
              name="possui_diagnostico"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Possui diagnóstico médico? *</FormLabel>
                  <FormControl>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sim" id="diagnostico-sim" />
                        <Label htmlFor="diagnostico-sim" className="font-normal cursor-pointer">Sim</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="nao" id="diagnostico-nao" />
                        <Label htmlFor="diagnostico-nao" className="font-normal cursor-pointer">Não</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />

            {possuiDiagnostico === 'sim' && (
              <div className="mt-4 space-y-4 pl-6 border-l-2">
                <FormField
                  control={form.control}
                  name="diagnostico_descricao"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descrição do diagnóstico</FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field}
                          placeholder="Descreva o diagnóstico médico e anexe laudos quando possível..."
                          rows={4}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            )}
          </div>

          <FormField
            control={form.control}
            name="observacoes_familia"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Observações da família</FormLabel>
                <FormControl>
                  <Textarea 
                    {...field}
                    placeholder="Informações adicionais que a família gostaria de compartilhar..."
                    rows={5}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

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
