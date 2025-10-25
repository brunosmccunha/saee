import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent } from '@/components/ui/card';

interface Module10FormProps {
  data: any;
  onSave: (data: any) => void;
}

export const Module10Form: React.FC<Module10FormProps> = ({ data, onSave }) => {
  const form = useForm({
    defaultValues: data || {
      nome_estudante_completo: '',
      turma: '',
      turno: '',
      profissionais_responsaveis: '',
      participacao_sala: '',
      interacao_estudantes: [],
      caracteristicas_estudante: []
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

  const participacaoOpcoes = [
    'Não participa das atividades da sala',
    'Participa apenas de algumas atividades',
    'Participa de algumas atividades e precisa de auxílio algumas vezes',
    'Participa de todas as atividades, mas sempre precisa de auxílio',
    'Participa de todas as atividades, mas algumas vezes precisa de auxílio',
    'Participa de todas as atividades e não precisa de auxílio'
  ];

  const interacaoOpcoes = [
    'O(a) estudante participa das atividades em grupo',
    'O(a) estudante tem amigos(as) na sala e interage com outros(as) adolescentes e adultos',
    'Existem colegas que cooperam nas atividades em sala e em estratégias de tutoria de pares',
    'O(a) estudante tem uma boa socialização no intervalo da aula',
    'O(a) estudante participa de eventos extra sala em horário de aula como projetos, passeios e festas',
    'O(a) estudante apresenta timidez excessiva e tenta fazer as atividades sozinho(a)',
    'O(a) estudante se esforça mas encontra dificuldade em participar das atividades em grupo',
    'O(a) estudante está sempre acompanhado do profissional de apoio'
  ];

  const caracteristicas = [
    'Demonstra interesse pelas atividades',
    'Realiza as atividades',
    'Segue instruções',
    'Manifesta timidez',
    'É aceito pelos(as) colegas',
    'Demonstra boa memória',
    'É criativo(a)',
    'Tem senso crítico'
  ];

  return (
    <Form {...form}>
      <div className="space-y-6">
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Caracterização do estudante com deficiência na sala de aula comum.
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="participacao" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="participacao">Participação</TabsTrigger>
            <TabsTrigger value="caracterizacao">Caracterização</TabsTrigger>
          </TabsList>

          <TabsContent value="participacao" className="space-y-4">
            <Card>
              <CardContent className="pt-6 space-y-4">
                <FormField
                  control={form.control}
                  name="nome_estudante_completo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome completo</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="participacao_sala"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Participação na sala</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value}>
                          {participacaoOpcoes.map((opcao) => (
                            <div key={opcao} className="flex items-center space-x-2">
                              <RadioGroupItem value={opcao} id={opcao} />
                              <FormLabel htmlFor={opcao} className="font-normal">{opcao}</FormLabel>
                            </div>
                          ))}
                        </RadioGroup>
                      </FormControl>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="caracterizacao">
            <Card>
              <CardContent className="pt-6">
                <FormField
                  control={form.control}
                  name="caracteristicas_estudante"
                  render={() => (
                    <FormItem>
                      <FormLabel>Características</FormLabel>
                      <div className="space-y-2 mt-4">
                        {caracteristicas.map((item) => (
                          <FormField
                            key={item}
                            control={form.control}
                            name="caracteristicas_estudante"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(item)}
                                    onCheckedChange={(checked) => {
                                      return checked
                                        ? field.onChange([...field.value, item])
                                        : field.onChange(field.value?.filter((value: string) => value !== item))
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="font-normal">{item}</FormLabel>
                              </FormItem>
                            )}
                          />
                        ))}
                      </div>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Form>
  );
};
