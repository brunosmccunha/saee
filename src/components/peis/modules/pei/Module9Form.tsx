import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel, FormDescription } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Module9FormProps {
  data: any;
  onSave: (data: any) => void;
}

export const Module9Form: React.FC<Module9FormProps> = ({ data, onSave }) => {
  const form = useForm({
    defaultValues: data || {
      equipe_docente: [],
      equipe_docente_outro: '',
      equipe_gestao: [],
      equipe_gestao_outro: '',
      equipe_multidisciplinar: [],
      equipe_multidisciplinar_outro: '',
      equipe_apoio: [],
      equipe_apoio_outro: '',
      familia_responsaveis: [],
      familia_responsaveis_outros: ''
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

  const equipesDocente = [
    'Professor(a) do ensino médio ou médio integrado',
    'Professor(a) da Educação de Jovens e Adultos (EJA)',
    'Professor(a) que ministra aulas no Ensino Superior',
    'Professor(a) de Educação Especial que atua na SRM',
    'Professor(a) de Educação Especial que atua com ensino colaborativo',
    'Professor(a) de Educação Especial que atua em Centro de AEE',
    'Professor(a) de Libras'
  ];

  const equipesGestao = [
    'Coordenador(a) Pedagógico',
    'Coordenador(a) da equipe de educação especial/inclusão escolar/núcleo de apoio',
    'Diretor(a) da instituição de ensino'
  ];

  const equipesMultidisciplinar = [
    'Assistente Social',
    'Consultor(a) em inclusão escolar',
    'Psicólogo(a) Escolar',
    'Pedagogo(a)',
    'Psicomotricista',
    'Psicopedagogo(a)',
    'Fonoaudiólogo(a)',
    'Terapeuta Ocupacional',
    'Fisioterapeuta',
    'Técnico(a) em Assuntos Educacionais'
  ];

  const equipesApoio = [
    'Cuidador(a)/Atendente Pessoal/Profissional de apoio',
    'Guia-intérprete',
    'Tradutor(a) e intérprete de Libras/Língua Portuguesa',
    'Instrutor(a) de Braille',
    'Profissional para audiodescrição',
    'Estagiário(a)'
  ];

  const familiaResponsaveis = [
    'Estudante',
    'Família/Responsáveis Legais'
  ];

  return (
    <Form {...form}>
      <form 
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          return false;
        }}
      >
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Identifique a equipe responsável pela elaboração e acompanhamento do PEI.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle>Membros da equipe docente</CardTitle>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="equipe_docente"
              render={() => (
                <FormItem>
                  <div className="space-y-3">
                    {equipesDocente.map((item) => (
                      <FormField
                        key={item}
                        control={form.control}
                        name="equipe_docente"
                        render={({ field }) => {
                          return (
                            <FormItem
                              key={item}
                              className="flex flex-row items-start space-x-3 space-y-0"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                              }}
                            >
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(item)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...(field.value || []), item])
                                      : field.onChange(
                                          (field.value || []).filter(
                                            (value: string) => value !== item
                                          )
                                        )
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal">
                                {item}
                              </FormLabel>
                            </FormItem>
                          )
                        }}
                      />
                    ))}
                  </div>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="equipe_docente_outro"
              render={({ field }) => (
                <FormItem className="mt-4">
                  <FormLabel>Outro(a)</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Especifique..." />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Membros da equipe de gestão</CardTitle>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="equipe_gestao"
              render={() => (
                <FormItem>
                  <div className="space-y-3">
                    {equipesGestao.map((item) => (
                      <FormField
                        key={item}
                        control={form.control}
                        name="equipe_gestao"
                        render={({ field }) => {
                          return (
                            <FormItem
                              key={item}
                              className="flex flex-row items-start space-x-3 space-y-0"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                              }}
                            >
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(item)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...(field.value || []), item])
                                      : field.onChange(
                                          (field.value || []).filter(
                                            (value: string) => value !== item
                                          )
                                        )
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal">
                                {item}
                              </FormLabel>
                            </FormItem>
                          )
                        }}
                      />
                    ))}
                  </div>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="equipe_gestao_outro"
              render={({ field }) => (
                <FormItem className="mt-4">
                  <FormLabel>Outro(a)</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Especifique..." />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Membros da equipe multidisciplinar</CardTitle>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="equipe_multidisciplinar"
              render={() => (
                <FormItem>
                  <div className="grid grid-cols-2 gap-3">
                    {equipesMultidisciplinar.map((item) => (
                      <FormField
                        key={item}
                        control={form.control}
                        name="equipe_multidisciplinar"
                        render={({ field }) => {
                          return (
                            <FormItem
                              key={item}
                              className="flex flex-row items-start space-x-3 space-y-0"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                              }}
                            >
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(item)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...(field.value || []), item])
                                      : field.onChange(
                                          (field.value || []).filter(
                                            (value: string) => value !== item
                                          )
                                        )
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal">
                                {item}
                              </FormLabel>
                            </FormItem>
                          )
                        }}
                      />
                    ))}
                  </div>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="equipe_multidisciplinar_outro"
              render={({ field }) => (
                <FormItem className="mt-4">
                  <FormLabel>Outro(a) profissional fora da escola</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Especifique..." />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Membros da equipe de apoio escolar</CardTitle>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="equipe_apoio"
              render={() => (
                <FormItem>
                  <div className="space-y-3">
                    {equipesApoio.map((item) => (
                      <FormField
                        key={item}
                        control={form.control}
                        name="equipe_apoio"
                        render={({ field }) => {
                          return (
                            <FormItem
                              key={item}
                              className="flex flex-row items-start space-x-3 space-y-0"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                              }}
                            >
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(item)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...(field.value || []), item])
                                      : field.onChange(
                                          (field.value || []).filter(
                                            (value: string) => value !== item
                                          )
                                        )
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal">
                                {item}
                              </FormLabel>
                            </FormItem>
                          )
                        }}
                      />
                    ))}
                  </div>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="equipe_apoio_outro"
              render={({ field }) => (
                <FormItem className="mt-4">
                  <FormLabel>Outro(a)</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Especifique..." />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Membros da família e/ou responsáveis legais</CardTitle>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="familia_responsaveis"
              render={() => (
                <FormItem>
                  <div className="space-y-3">
                    {familiaResponsaveis.map((item) => (
                      <FormField
                        key={item}
                        control={form.control}
                        name="familia_responsaveis"
                        render={({ field }) => {
                          return (
                            <FormItem
                              key={item}
                              className="flex flex-row items-start space-x-3 space-y-0"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                              }}
                            >
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(item)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...(field.value || []), item])
                                      : field.onChange(
                                          (field.value || []).filter(
                                            (value: string) => value !== item
                                          )
                                        )
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal">
                                {item}
                              </FormLabel>
                            </FormItem>
                          )
                        }}
                      />
                    ))}
                  </div>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="familia_responsaveis_outros"
              render={({ field }) => (
                <FormItem className="mt-4">
                  <FormLabel>Outros(as)</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Especifique..." />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>
      </form>
    </Form>
  );
};
