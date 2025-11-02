import React, { useEffect } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormDescription } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { InfoIcon } from 'lucide-react';
import { FileUploadSection } from '@/components/peis/modules/FileUploadSection';

interface Module7FormProps {
  data: any;
  onSave: (data: any) => void;
  peiId: string;
}

export const Module7Form: React.FC<Module7FormProps> = ({ data, onSave, peiId }) => {
  const form = useForm({
    defaultValues: data || {
      estrategias_universalistas: [],
      estrategias_outro: '',
      condicoes_acessibilidade: [],
      condicoes_acessibilidade_outro: '',
      testes_avaliativos_docente: '',
      testes_avaliativos_docente_anexos: [],
      testes_avaliativos_aee: '',
      testes_avaliativos_aee_anexos: []
    }
  });

  // Re-hidratar form quando data mudar
  useEffect(() => {
    if (data && Object.keys(data).length > 0) {
      console.log('[Module7] Resetting form with data:', data);
      form.reset(data);
    }
  }, [data]);

  // Auto-save quando form mudar
  useEffect(() => {
    const subscription = form.watch((value) => {
      onSave(value);
    });
    return () => subscription.unsubscribe();
  }, [form.watch, onSave]);

  const estrategiasOptions = [
    'Ensino colaborativo – Coensino/Professor de apoio/Bidocência',
    'Desenho Universal para Aprendizagem (DUA)',
    'Ensino Diferenciado',
    'Aprendizagem cooperativa',
    'Tutoria de Pares',
    'Profissional de Apoio Escolar/Auxiliar educacional/Estagiário(a)',
    'Outro'
  ];

  const acessibilidadeOptions = [
    'Acessibilidade arquitetônica',
    'Adequações de tamanho e altura dos recursos visuais expostos',
    'Condições de iluminação(conforto visual)',
    'Condições de sonoridade(conforto acústico)',
    'Mobiliário adequado as especificidades dos(as) estudantes',
    'Organização espacial adequada à usuários(as) de cadeira de rodas',
    'Organização espacial adequada aos estudantes surdos ou com deficiência auditiva',
    'Organização dos agrupamentos de estudantes (tamanho/ homogeneidade/heterogeneidade)',
    'Presença de um cuidador(a)/atendente pessoal/profissional de apoio',
    'Guia-intérprete',
    'Tradutor(a) e intérprete de LIBRAS / Língua Portuguesa',
    'Instrutor(a) de Braille',
    'Profissional para audiodescrição',
    'Não requer adequações para promover acessibilidade',
    'Outro'
  ];

  const estrategiasValue = form.watch('estrategias_universalistas') || [];
  const acessibilidadeValue = form.watch('condicoes_acessibilidade') || [];

  return (
    <FormProvider {...form}>
      <form onSubmit={(e) => e.preventDefault()}>
        <div className="space-y-6">
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Defina as etapas para elaboração do PEI. Os dados são salvos automaticamente.
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="estrategias" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="estrategias">Estratégias</TabsTrigger>
            <TabsTrigger value="acessibilidade">Acessibilidade</TabsTrigger>
            <TabsTrigger value="guia">Guia Norteador</TabsTrigger>
          </TabsList>

          <TabsContent value="estrategias" className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="estrategias_universalistas"
              render={() => (
                <FormItem>
                  <FormLabel>Estratégias universalistas para o ensino em turmas heterogêneas</FormLabel>
                  <FormDescription>
                    Quais dos serviços para assegurar a inclusão escolar são ofertados ao estudante com deficiência no contexto da classe comum:
                  </FormDescription>
                  <div className="space-y-3 mt-2">
                    {estrategiasOptions.map((option) => (
                      <FormField
                        key={option}
                        control={form.control}
                        name="estrategias_universalistas"
                        render={({ field }) => (
                          <FormItem 
                            className="flex items-start space-x-3 space-y-0"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}
                          >
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(option)}
                                onCheckedChange={(checked) => {
                                  const currentValue = field.value || [];
                                  const newValue = checked
                                    ? [...currentValue, option]
                                    : currentValue.filter((val: string) => val !== option);
                                  field.onChange(newValue);
                                }}
                                onClick={(e) => e.stopPropagation()}
                              />
                            </FormControl>
                            <FormLabel className="font-normal">
                              {option}
                            </FormLabel>
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>
                </FormItem>
              )}
            />

            {estrategiasValue.includes('Outro') && (
              <FormField
                control={form.control}
                name="estrategias_outro"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Especifique outro</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Descreva a outra estratégia..." />
                    </FormControl>
                  </FormItem>
                )}
              />
            )}
          </TabsContent>

          <TabsContent value="acessibilidade" className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="condicoes_acessibilidade"
              render={() => (
                <FormItem>
                  <FormLabel>Condições de acessibilidade</FormLabel>
                  <FormDescription>
                    Quais as condições de acessibilidade necessárias no prédio e nas salas de aula da instituição para esse estudante?
                  </FormDescription>
                  <div className="space-y-3 mt-2">
                    {acessibilidadeOptions.map((option) => (
                      <FormField
                        key={option}
                        control={form.control}
                        name="condicoes_acessibilidade"
                        render={({ field }) => (
                          <FormItem 
                            className="flex items-start space-x-3 space-y-0"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}
                          >
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(option)}
                                onCheckedChange={(checked) => {
                                  const currentValue = field.value || [];
                                  const newValue = checked
                                    ? [...currentValue, option]
                                    : currentValue.filter((val: string) => val !== option);
                                  field.onChange(newValue);
                                }}
                                onClick={(e) => e.stopPropagation()}
                              />
                            </FormControl>
                            <FormLabel className="font-normal">
                              {option}
                            </FormLabel>
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>
                </FormItem>
              )}
            />

            {acessibilidadeValue.includes('Outro') && (
              <FormField
                control={form.control}
                name="condicoes_acessibilidade_outro"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Especifique outro</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Descreva a outra condição de acessibilidade..." />
                    </FormControl>
                  </FormItem>
                )}
              />
            )}
          </TabsContent>

          <TabsContent value="guia" className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="testes_avaliativos_docente"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Testes avaliativos - Corpo Docente</FormLabel>
                  <FormDescription className="space-y-2">
                    <p><strong>Quais testes avaliativos foram usados para identificar o repertório de partida geral do(a) estudante com deficiência realizadas pelo corpo docente?</strong></p>
                    <p className="text-xs">(Anexar os relatórios ao PEI)</p>
                    <p className="text-xs mt-2">Caso não possua testes de avaliação padronizados, considerar:</p>
                    <ul className="text-xs list-disc list-inside space-y-1 ml-2">
                      <li>Descrição do perfil acadêmico (receptividade, concentração, cumprimento de tarefas, metodologias, domínio de linguagens, capacidade interpretativa e comunicativa, raciocínio lógico)</li>
                      <li>Caracterização da conduta afetivo-relacional (relacionamento interpessoal, reações a desafios e frustrações, atitudes disciplinares, posição ante regras, alteridade e solidariedade)</li>
                      <li>Identificação de potencialidades e limitações (habilidades requeridas pelos componentes curriculares)</li>
                      <li>Condição do estudante diante das competências profissionais (correlação de desempenho acadêmico e previsão profissional futura)</li>
                    </ul>
                  </FormDescription>
                  <FormControl>
                    <Textarea 
                      {...field} 
                      placeholder="Descreva os testes avaliativos aplicados pelo corpo docente..."
                      rows={8}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="testes_avaliativos_aee"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Testes avaliativos - Atendimento Educacional Especializado (AEE)</FormLabel>
                  <FormDescription className="space-y-2">
                    <p><strong>Quais testes avaliativos foram usados para identificar o repertório de partida do(a) estudante com deficiência considerando as habilidades específicas para o AEE realizadas pelo docente de educação especial?</strong></p>
                    <p className="text-xs">(Anexar os relatórios ao PEI)</p>
                    <p className="text-xs mt-2">Caso não possua testes de avaliação padronizados, considerar as potencialidades e dificuldades nos seguintes aspectos:</p>
                    <ul className="text-xs list-disc list-inside space-y-1 ml-2">
                      <li>PERCEPÇÃO - visual, auditiva, tátil, sinestésica, espacial e temporal</li>
                      <li>FUNÇÃO COGNITIVA – seleção, compreensão e manutenção de ordens, identificação de personagens</li>
                      <li>MEMÓRIA - auditiva, visual, verbal e numérica</li>
                      <li>LINGUAGEM - língua oral, expressão oral, leitura, escrita, uso de outros sistemas linguísticos (LIBRAS, CAA)</li>
                      <li>RACIOCÍNIO LÓGICO - compreensão de relações, reconhecimento de absurdos, capacidade de conclusões lógicas, resolução de problemas</li>
                      <li>DESENVOLVIMENTO E CAPACIDADE MOTORA - postura, locomoção, manipulação, lateralidade, equilíbrio, orientação espaço-temporal</li>
                      <li>FUNÇÃO EMOCIONAL, AFETIVA E SOCIAL - estado emocional, reação à frustração, isolamento, medos, capacidade de iniciativa, interação grupal, cooperação</li>
                    </ul>
                  </FormDescription>
                  <FormControl>
                    <Textarea 
                      {...field} 
                      placeholder="Descreva os testes avaliativos aplicados pelo docente de educação especial (AEE)..."
                      rows={8}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="testes_avaliativos_docente_anexos"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <FileUploadSection
                      label="Anexar documentos (Corpo Docente)"
                      description="Anexe testes avaliativos, provas, trabalhos ou documentos relacionados."
                      existingFiles={field.value || []}
                      onFilesChange={field.onChange}
                      peiId={peiId}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="testes_avaliativos_aee_anexos"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <FileUploadSection
                      label="Anexar documentos (AEE)"
                      description="Anexe testes avaliativos, provas, trabalhos ou documentos relacionados."
                      existingFiles={field.value || []}
                      onFilesChange={field.onChange}
                      peiId={peiId}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </TabsContent>
        </Tabs>
        </div>
      </form>
    </FormProvider>
  );
};
