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
      turma: '',
      turno: '',
      profissionais_responsaveis: '',
      participacao_sala: '',
      participacao_sala_outros: '',
      interacao_estudantes: [],
      interacao_estudantes_outros: '',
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
    'Participa de todas as atividades e não precisa de auxílio',
    'Outros'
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
    'Acusa fadiga após quaisquer atividades',
    'Segue instruções',
    'Apresenta prontidão na aprendizagem',
    'Maneja bem o material de aula',
    'Usa Tecnologia Assistiva',
    'Pronúncia palavras com dificuldade',
    'Manifesta timidez',
    'Partilha seus objetos com boa vontade',
    'É cortês com as pessoas',
    'É aceito pelos(as) colegas',
    'Revela segurança e equilíbrio',
    'Pede ajuda quando necessita',
    'Demonstra agressividade',
    'Aceita mudança na rotina',
    'Conclui as atividades no tempo previsto',
    'É pontual',
    'Demonstra boa memória',
    'Aprende com rapidez e facilidade',
    'Gosta de ideias novas',
    'Tem vocabulário extenso para sua idade',
    'Diz coisas com graça e humor',
    'É impaciente',
    'É bom(a) desenhista',
    'Preocupa-se com o sentimento dos outros',
    'Gosta de adivinhações e problemas',
    'Sempre pergunta: - Por que...?',
    'Diz as verdades sem inibições',
    'Quer aprofundar-se nos assuntos',
    'É original em suas perguntas e respostas',
    'Tem facilidade para mostrar o que sente',
    'Costuma ter ideias diferentes e aproveitáveis',
    'Faz perguntas provocativas',
    'Gosta de ler',
    'Fala facilmente com os outros',
    'Defende suas ideias com pronta e lógica argumentação',
    'Gosta de recitar, escrever poesias e estórias',
    'Gosta de fazer coleções',
    'É criativo(a)',
    'Tem senso crítico',
    'Aceita e propõe desafios',
    'Como aluno(a) é as vezes muito agitado(a)',
    'Revolta-se com controle excessivo',
    'Prefere atividades novas às rotineiras',
    'Tem habilidades artísticas acima da média',
    'É persistente e gosta do que faz',
    'Com frequência apresenta ideias e soluções'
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
                  name="turma"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Turma</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="turno"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Turno</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value}>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="matutino" id="turno_matutino" />
                            <FormLabel htmlFor="turno_matutino" className="font-normal">Matutino</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="vespertino" id="turno_vespertino" />
                            <FormLabel htmlFor="turno_vespertino" className="font-normal">Vespertino</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="noturno" id="turno_noturno" />
                            <FormLabel htmlFor="turno_noturno" className="font-normal">Noturno</FormLabel>
                          </div>
                        </RadioGroup>
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="profissionais_responsaveis"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Profissionais Responsáveis</FormLabel>
                      <FormControl>
                        <Textarea {...field} rows={3} />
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

                {form.watch('participacao_sala') === 'Outros' && (
                  <FormField
                    control={form.control}
                    name="participacao_sala_outros"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Especifique outros</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="interacao_estudantes"
                  render={() => (
                    <FormItem>
                      <FormLabel>Interação com estudantes</FormLabel>
                      <div className="space-y-2 mt-4">
                        {interacaoOpcoes.map((item) => (
                          <FormField
                            key={item}
                            control={form.control}
                            name="interacao_estudantes"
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

                {form.watch('interacao_estudantes')?.includes('O(a) estudante está sempre acompanhado do profissional de apoio') && (
                  <FormField
                    control={form.control}
                    name="interacao_estudantes_outros"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Observações adicionais</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                )}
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
