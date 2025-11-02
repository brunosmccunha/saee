import React, { useEffect } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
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
      // Aba 1
      adequacoes_organizacionais_necessidade: '',
      adequacoes_organizacionais_tipos: [],
      adequacoes_organizacionais_outros: '',
      
      // Aba 2
      objetivos_diferenciacoes: '',
      objetivos_tipos: [],
      objetivos_tipos_outros: '',
      objetivos_pontos_contemplados: [],
      objetivos_pontos_outros: '',
      objetivo_original: '',
      objetivo_alterado: '',
      meta_curto_prazo: '',
      meta_medio_prazo: '',
      meta_longo_prazo: '',
      
      // Aba 3
      conteudo_modificacoes: '',
      conteudo_tipos: [],
      conteudo_tipos_outros: '',
      conteudo_original_alterado: '',
      metodologia_diferenciacoes: '',
      metodologia_tipos: [],
      metodologia_tipos_outros: '',
      
      // Aba 4
      reforcos_frequencia: '',
      reforcos_tipos: [],
      reforcos_tipos_outros: '',
      suportes_orientacao_verbal_por: '',
      suportes_dica_visual_por: '',
      suportes_ajuda_fisica_por: '',
      suportes_outro: '',
      
      // Aba 5
      estrategias_escrita: [],
      estrategias_escrita_outro: '',
      
      // Aba 6
      recursos_comunicacao: [],
      
      // Aba 7
      materiais_alteracoes: '',
      materiais_tipos: [],
      materiais_outros: '',
      materiais_frequencia: '',
      materiais_procedencia: '',
      recursos_existentes: [],
      recursos_existentes_outros: '',
      recursos_necessarios_novos: '',
      recursos_necessarios_qual: '',
      recursos_justificativa: '',
      recursos_como_obter: '',
      recursos_treinamento: '',
      
      // Aba 8
      avaliacao_frequencia_estudante: '',
      avaliacao_frequencia_outros: '',
      avaliacao_desempenho: '',
      avaliacao_desempenho_outros: '',
      avaliacao_alteracoes: [],
      avaliacao_alteracoes_outros: '',
      avaliacao_escritas_modificacoes: [],
      avaliacao_escritas_outros: '',
      
      // Aba 9
      servicos_extraclasse: [],
      servicos_extraclasse_outros: '',
      
      // Aba 10
      periodicidade_avaliacao: '',
      dias_aviso_antecipado: 7
    }
  });

  // Re-hidratar form quando data mudar
  useEffect(() => {
    if (data && Object.keys(data).length > 0) {
      console.log('[Module11] Resetting form with data:', data);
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

  return (
    <FormProvider {...form}>
      <form onSubmit={(e) => e.preventDefault()}>
        <div className="space-y-6">
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Plano de Ação do PEI com adequações, objetivos, estratégias e avaliação detalhados.
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="aba1" className="w-full">
          <TabsList className="grid w-full grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-10 gap-1">
            <TabsTrigger value="aba1">Adequações</TabsTrigger>
            <TabsTrigger value="aba2">Objetivos</TabsTrigger>
            <TabsTrigger value="aba3">Conteúdo</TabsTrigger>
            <TabsTrigger value="aba4">Reforços</TabsTrigger>
            <TabsTrigger value="aba5">Escrita</TabsTrigger>
            <TabsTrigger value="aba6">Comunicação</TabsTrigger>
            <TabsTrigger value="aba7">Materiais</TabsTrigger>
            <TabsTrigger value="aba8">Avaliação</TabsTrigger>
            <TabsTrigger value="aba9">Extraclasse</TabsTrigger>
            <TabsTrigger value="aba10">Prazo</TabsTrigger>
          </TabsList>

          {/* Aba 1: Adequações Organizacionais */}
          <TabsContent value="aba1">
            <Card>
              <CardHeader>
                <CardTitle>Adequações Organizacionais</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="adequacoes_organizacionais_necessidade"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Existe necessidade de alguma adequação organizacional?</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value}>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="sim" id="adequacoes_sim" />
                            <FormLabel className="font-normal cursor-pointer">Sim</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="nao" id="adequacoes_nao" />
                            <FormLabel className="font-normal cursor-pointer">Não</FormLabel>
                          </div>
                        </RadioGroup>
                      </FormControl>
                    </FormItem>
                  )}
                />

                {form.watch('adequacoes_organizacionais_necessidade') === 'sim' && (
                  <FormField
                    control={form.control}
                    name="adequacoes_organizacionais_tipos"
                    render={() => (
                      <FormItem>
                        <FormLabel>Tipos de adequação</FormLabel>
                        <div className="space-y-2">
                          {[
                            { id: 'organizacao_turmas', label: 'Organização de turmas' },
                            { id: 'organizacao_horarios', label: 'Organização de horários' },
                            { id: 'organizacao_espacos', label: 'Organização de espaços' },
                            { id: 'organizacao_mobiliario', label: 'Organização do mobiliário' },
                            { id: 'organizacao_agrupamentos', label: 'Organização de agrupamentos de estudantes' },
                            { id: 'outros', label: 'Outros' }
                          ].map((item) => (
                            <FormField
                              key={item.id}
                              control={form.control}
                              name="adequacoes_organizacionais_tipos"
                              render={({ field }) => (
                                  <FormItem 
                                    className="flex items-center space-x-2"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                    }}
                                  >
                                  <FormControl>
                                    <Checkbox
                                      checked={field.value?.includes(item.id)}
                                      onCheckedChange={(checked) => {
                                        const updatedValue = checked
                                          ? [...(field.value || []), item.id]
                                          : (field.value || []).filter((value: string) => value !== item.id);
                                        field.onChange(updatedValue);
                                      }}
                                    />
                                  </FormControl>
                                  <FormLabel className="!mt-0 font-normal">{item.label}</FormLabel>
                                </FormItem>
                              )}
                            />
                          ))}
                        </div>
                      </FormItem>
                    )}
                  />
                )}

                {form.watch('adequacoes_organizacionais_tipos')?.includes('outros') && (
                  <FormField
                    control={form.control}
                    name="adequacoes_organizacionais_outros"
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
              </CardContent>
            </Card>
          </TabsContent>

          {/* Aba 2: Objetivos e Metas */}
          <TabsContent value="aba2">
            <Card>
              <CardHeader>
                <CardTitle>Elaboração dos Objetivos e Metas do PEI</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="objetivos_diferenciacoes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Há ou haverá diferenciações nos objetivos específicos das disciplinas?</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value}>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="sim" id="obj_dif_sim" />
                            <FormLabel className="font-normal cursor-pointer">Sim</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="nao" id="obj_dif_nao" />
                            <FormLabel className="font-normal cursor-pointer">Não</FormLabel>
                          </div>
                        </RadioGroup>
                      </FormControl>
                    </FormItem>
                  )}
                />

                {form.watch('objetivos_diferenciacoes') === 'sim' && (
                  <>
                    <FormField
                      control={form.control}
                      name="objetivos_tipos"
                      render={() => (
                        <FormItem>
                          <FormLabel>Tipos de diferenciação</FormLabel>
                          <div className="space-y-2">
                            {[
                              { id: 'diferentes', label: 'Diferentes' },
                              { id: 'mais_simples', label: 'Mais simples' },
                              { id: 'reduzidos', label: 'Reduzidos' },
                              { id: 'ampliados', label: 'Ampliados' },
                              { id: 'outros', label: 'Outros' }
                            ].map((item) => (
                              <FormField
                                key={item.id}
                                control={form.control}
                                name="objetivos_tipos"
                                render={({ field }) => (
                                  <FormItem 
                                    className="flex items-center space-x-2"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value?.includes(item.id)}
                                        onCheckedChange={(checked) => {
                                          const updatedValue = checked
                                            ? [...(field.value || []), item.id]
                                            : (field.value || []).filter((value: string) => value !== item.id);
                                          field.onChange(updatedValue);
                                        }}
                                      />
                                    </FormControl>
                                    <FormLabel className="!mt-0 font-normal">{item.label}</FormLabel>
                                  </FormItem>
                                )}
                              />
                            ))}
                          </div>
                        </FormItem>
                      )}
                    />

                    {form.watch('objetivos_tipos')?.includes('outros') && (
                      <FormField
                        control={form.control}
                        name="objetivos_tipos_outros"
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
                      name="objetivos_pontos_contemplados"
                      render={() => (
                        <FormItem>
                          <FormLabel>Os objetivos contemplam os seguintes pontos?</FormLabel>
                          <div className="space-y-2">
                            {[
                              { id: 'acessibilidade', label: 'Acessibilidade' },
                              { id: 'autonomia', label: 'Autonomia' },
                              { id: 'comunicacao', label: 'Comunicação' },
                              { id: 'interacao_social', label: 'Interação Social' },
                              { id: 'mobilidade', label: 'Mobilidade' },
                              { id: 'autocuidado', label: 'Autocuidado' },
                              { id: 'vida_domestica', label: 'Vida Doméstica' },
                              { id: 'aprendizagem', label: 'Aprendizagem' },
                              { id: 'desenvolvimento_cognitivo', label: 'Desenvolvimento Cognitivo' },
                              { id: 'desenvolvimento_motor', label: 'Desenvolvimento Motor' },
                              { id: 'desenvolvimento_afetivo', label: 'Desenvolvimento Afetivo' },
                              { id: 'desenvolvimento_social', label: 'Desenvolvimento Social' },
                              { id: 'areas_interesse', label: 'Áreas de Interesse do Estudante' },
                              { id: 'potencialidades', label: 'Potencialidades' },
                              { id: 'necessidades_especificas', label: 'Necessidades Específicas' },
                              { id: 'outros', label: 'Outros' }
                            ].map((item) => (
                              <FormField
                                key={item.id}
                                control={form.control}
                                name="objetivos_pontos_contemplados"
                                render={({ field }) => (
                                  <FormItem 
                                    className="flex items-center space-x-2"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value?.includes(item.id)}
                                        onCheckedChange={(checked) => {
                                          const updatedValue = checked
                                            ? [...(field.value || []), item.id]
                                            : (field.value || []).filter((value: string) => value !== item.id);
                                          field.onChange(updatedValue);
                                        }}
                                      />
                                    </FormControl>
                                    <FormLabel className="!mt-0 font-normal">{item.label}</FormLabel>
                                  </FormItem>
                                )}
                              />
                            ))}
                          </div>
                        </FormItem>
                      )}
                    />

                    {form.watch('objetivos_pontos_contemplados')?.includes('outros') && (
                      <FormField
                        control={form.control}
                        name="objetivos_pontos_outros"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Especifique outros pontos</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    )}

                    <FormField
                      control={form.control}
                      name="objetivo_original"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Objetivo Original da Disciplina</FormLabel>
                          <FormControl>
                            <Textarea {...field} rows={3} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="objetivo_alterado"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Objetivo Alterado/Adaptado</FormLabel>
                          <FormControl>
                            <Textarea {...field} rows={3} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="meta_curto_prazo"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Meta a Curto Prazo (até 3 meses)</FormLabel>
                          <FormControl>
                            <Textarea {...field} rows={3} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="meta_medio_prazo"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Meta a Médio Prazo (3 a 6 meses)</FormLabel>
                          <FormControl>
                            <Textarea {...field} rows={3} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="meta_longo_prazo"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Meta a Longo Prazo (6 a 12 meses)</FormLabel>
                          <FormControl>
                            <Textarea {...field} rows={3} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Aba 3: Conteúdo e Didática */}
          <TabsContent value="aba3">
            <Card>
              <CardHeader>
                <CardTitle>Adequações no Conteúdo e Didática Docente</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h3 className="font-semibold">Modificações nos Conteúdos</h3>
                  <FormField
                    control={form.control}
                    name="conteudo_modificacoes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Há ou haverá modificações nos conteúdos?</FormLabel>
                        <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value}>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="sim" id="cont_mod_sim" />
                            <FormLabel className="font-normal cursor-pointer">Sim</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="nao" id="cont_mod_nao" />
                            <FormLabel className="font-normal cursor-pointer">Não</FormLabel>
                          </div>
                        </RadioGroup>
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  {form.watch('conteudo_modificacoes') === 'sim' && (
                    <>
                      <FormField
                        control={form.control}
                        name="conteudo_tipos"
                        render={() => (
                          <FormItem>
                            <FormLabel>Tipos de modificação</FormLabel>
                            <div className="space-y-2">
                              {[
                                { id: 'priorizacao', label: 'Priorização de conteúdos essenciais' },
                                { id: 'simplificacao', label: 'Simplificação de conteúdos' },
                                { id: 'eliminacao', label: 'Eliminação de conteúdos secundários' },
                                { id: 'ampliacao', label: 'Ampliação de conteúdos de interesse' },
                                { id: 'sequenciacao', label: 'Sequenciação diferente' },
                                { id: 'temporalidade', label: 'Temporalidade diferenciada' },
                                { id: 'introducao_novos', label: 'Introdução de novos conteúdos' },
                                { id: 'aprofundamento', label: 'Aprofundamento de temas específicos' },
                                { id: 'outros', label: 'Outros' }
                              ].map((item) => (
                                <FormField
                                  key={item.id}
                                  control={form.control}
                                  name="conteudo_tipos"
                                  render={({ field }) => (
                                    <FormItem 
                                      className="flex items-center space-x-2"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <FormControl>
                                        <Checkbox
                                          checked={field.value?.includes(item.id)}
                                          onCheckedChange={(checked) => {
                                            const updatedValue = checked
                                              ? [...(field.value || []), item.id]
                                              : (field.value || []).filter((value: string) => value !== item.id);
                                            field.onChange(updatedValue);
                                          }}
                                        />
                                      </FormControl>
                                      <FormLabel className="!mt-0 font-normal">{item.label}</FormLabel>
                                    </FormItem>
                                  )}
                                />
                              ))}
                            </div>
                          </FormItem>
                        )}
                      />

                      {form.watch('conteudo_tipos')?.includes('outros') && (
                        <FormField
                          control={form.control}
                          name="conteudo_tipos_outros"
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
                        name="conteudo_original_alterado"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Descreva o conteúdo original e como será alterado</FormLabel>
                            <FormControl>
                              <Textarea {...field} rows={4} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </>
                  )}
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold">Diferenciações na Metodologia</h3>
                  <FormField
                    control={form.control}
                    name="metodologia_diferenciacoes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Há ou haverá diferenciações na metodologia?</FormLabel>
                        <FormControl>
                          <RadioGroup onValueChange={field.onChange} value={field.value}>
                            <div className="flex items-center space-x-2" onClick={(e) => e.preventDefault()}>
                              <RadioGroupItem value="sim" id="met_dif_sim" />
                              <FormLabel className="font-normal cursor-pointer">Sim</FormLabel>
                            </div>
                            <div className="flex items-center space-x-2" onClick={(e) => e.preventDefault()}>
                              <RadioGroupItem value="nao" id="met_dif_nao" />
                              <FormLabel className="font-normal cursor-pointer">Não</FormLabel>
                            </div>
                          </RadioGroup>
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  {form.watch('metodologia_diferenciacoes') === 'sim' && (
                    <>
                      <FormField
                        control={form.control}
                        name="metodologia_tipos"
                        render={() => (
                          <FormItem>
                            <FormLabel>Tipos de diferenciação metodológica</FormLabel>
                            <div className="space-y-2">
                              {[
                                { id: 'instrucoes_verbais', label: 'Instruções verbais individuais' },
                                { id: 'demonstracoes', label: 'Demonstrações práticas' },
                                { id: 'modelagem', label: 'Modelagem' },
                                { id: 'apoio_visual', label: 'Apoio visual constante' },
                                { id: 'tempo_adicional', label: 'Tempo adicional para conclusão' },
                                { id: 'repeticao_instrucoes', label: 'Repetição de instruções' },
                                { id: 'atividades_praticas', label: 'Atividades mais práticas' },
                                { id: 'outros', label: 'Outros' }
                              ].map((item) => (
                                <FormField
                                  key={item.id}
                                  control={form.control}
                                  name="metodologia_tipos"
                                  render={({ field }) => (
                                    <FormItem 
                                      className="flex items-center space-x-2"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <FormControl>
                                        <Checkbox
                                          checked={field.value?.includes(item.id)}
                                          onCheckedChange={(checked) => {
                                            const updatedValue = checked
                                              ? [...(field.value || []), item.id]
                                              : (field.value || []).filter((value: string) => value !== item.id);
                                            field.onChange(updatedValue);
                                          }}
                                        />
                                      </FormControl>
                                      <FormLabel className="!mt-0 font-normal">{item.label}</FormLabel>
                                    </FormItem>
                                  )}
                                />
                              ))}
                            </div>
                          </FormItem>
                        )}
                      />

                      {form.watch('metodologia_tipos')?.includes('outros') && (
                        <FormField
                          control={form.control}
                          name="metodologia_tipos_outros"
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
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Aba 4: Reforçadores e Suportes */}
          <TabsContent value="aba4">
            <Card>
              <CardHeader>
                <CardTitle>Reforçadores e Suportes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="reforcos_frequencia"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Frequência dos reforços</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value}>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="constante" id="ref_constante" />
                            <FormLabel className="font-normal cursor-pointer">Constante</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="frequente" id="ref_frequente" />
                            <FormLabel className="font-normal cursor-pointer">Frequente</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="periodica" id="ref_periodica" />
                            <FormLabel className="font-normal cursor-pointer">Periódica</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="esporadica" id="ref_esporadica" />
                            <FormLabel className="font-normal cursor-pointer">Esporádica</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="nao_necessita" id="ref_nao_necessita" />
                            <FormLabel className="font-normal cursor-pointer">Não necessita</FormLabel>
                          </div>
                        </RadioGroup>
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="reforcos_tipos"
                  render={() => (
                    <FormItem>
                      <FormLabel>Tipos de reforçadores</FormLabel>
                      <div className="space-y-2">
                        {[
                          { id: 'verbal', label: 'Verbal (elogio, encorajamento)' },
                          { id: 'gestual', label: 'Gestual (aceno, sorriso)' },
                          { id: 'social', label: 'Social (aprovação do grupo)' },
                          { id: 'material', label: 'Material (adesivos, certificados)' },
                          { id: 'atividade', label: 'Atividade (tempo livre, escolha de atividade)' },
                          { id: 'outros', label: 'Outros' }
                        ].map((item) => (
                          <FormField
                            key={item.id}
                            control={form.control}
                            name="reforcos_tipos"
                            render={({ field }) => (
                              <FormItem 
                                className="flex items-center space-x-2"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(item.id)}
                                    onCheckedChange={(checked) => {
                                      const updatedValue = checked
                                        ? [...(field.value || []), item.id]
                                        : (field.value || []).filter((value: string) => value !== item.id);
                                      field.onChange(updatedValue);
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="!mt-0 font-normal">{item.label}</FormLabel>
                              </FormItem>
                            )}
                          />
                        ))}
                      </div>
                    </FormItem>
                  )}
                />

                {form.watch('reforcos_tipos')?.includes('outros') && (
                  <FormField
                    control={form.control}
                    name="reforcos_tipos_outros"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Especifique outros reforçadores</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                )}

                <div className="space-y-4 border-t pt-4">
                  <h3 className="font-semibold">Suportes Necessários</h3>
                  
                  <FormField
                    control={form.control}
                    name="suportes_orientacao_verbal_por"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Orientação verbal (fornecida por quem?)</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Ex: Professor, monitor, colega" />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="suportes_dica_visual_por"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Dica visual (fornecida por quem?)</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Ex: Professor, monitor" />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="suportes_ajuda_fisica_por"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ajuda física (fornecida por quem?)</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Ex: Cuidador, professor" />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="suportes_outro"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Outro tipo de suporte (especifique e indique quem fornece)</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Aba 5: Estratégias de Escrita */}
          <TabsContent value="aba5">
            <Card>
              <CardHeader>
                <CardTitle>Adequações nas Estratégias de Escrita</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="estrategias_escrita"
                  render={() => (
                    <FormItem>
                      <FormLabel>Estratégias utilizadas</FormLabel>
                      <div className="space-y-2">
                        {[
                          { id: 'computador', label: 'Uso de computador' },
                          { id: 'escriba', label: 'Escriba (alguém escreve por ele)' },
                          { id: 'ampliacao_texto', label: 'Ampliação de texto' },
                          { id: 'reducao_texto', label: 'Redução de quantidade de texto' },
                          { id: 'guias_escrita', label: 'Guias de escrita (pautas ampliadas)' },
                          { id: 'adaptador_lapis', label: 'Adaptador de lápis/caneta' },
                          { id: 'comunicacao_alternativa', label: 'Sistemas de comunicação alternativa' },
                          { id: 'braille', label: 'Escrita em Braille' },
                          { id: 'teclado_adaptado', label: 'Teclado adaptado' },
                          { id: 'software_voz', label: 'Software de voz para texto' },
                          { id: 'prancheta_inclinada', label: 'Prancheta inclinada' },
                          { id: 'antiderrapante', label: 'Material antiderrapante' },
                          { id: 'resposta_oral', label: 'Permite resposta oral ao invés de escrita' },
                          { id: 'outro', label: 'Outro' }
                        ].map((item) => (
                          <FormField
                            key={item.id}
                            control={form.control}
                            name="estrategias_escrita"
                            render={({ field }) => (
                              <FormItem 
                                className="flex items-center space-x-2"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(item.id)}
                                    onCheckedChange={(checked) => {
                                      const updatedValue = checked
                                        ? [...(field.value || []), item.id]
                                        : (field.value || []).filter((value: string) => value !== item.id);
                                      field.onChange(updatedValue);
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="!mt-0 font-normal">{item.label}</FormLabel>
                              </FormItem>
                            )}
                          />
                        ))}
                      </div>
                    </FormItem>
                  )}
                />

                {form.watch('estrategias_escrita')?.includes('outro') && (
                  <FormField
                    control={form.control}
                    name="estrategias_escrita_outro"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Especifique outra estratégia</FormLabel>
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

          {/* Aba 6: Comunicação */}
          <TabsContent value="aba6">
            <Card>
              <CardHeader>
                <CardTitle>Adequações no Tipo de Comunicação</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="recursos_comunicacao"
                  render={() => (
                    <FormItem>
                      <FormLabel>Recursos de comunicação utilizados</FormLabel>
                      <div className="space-y-2">
                        {[
                          { id: 'verbal', label: 'Comunicação verbal' },
                          { id: 'libras', label: 'LIBRAS (Língua Brasileira de Sinais)' },
                          { id: 'gestos', label: 'Gestos' },
                          { id: 'expressoes_faciais', label: 'Expressões faciais' },
                          { id: 'prancha_comunicacao', label: 'Prancha de comunicação' },
                          { id: 'pecs', label: 'PECS (Sistema de Comunicação por Troca de Figuras)' },
                          { id: 'comunicador_dinamico', label: 'Comunicador dinâmico (tablet/software)' },
                          { id: 'aplicativo_comunicacao', label: 'Aplicativo de comunicação' },
                          { id: 'escrita', label: 'Escrita' },
                          { id: 'desenhos', label: 'Desenhos' },
                          { id: 'fotografias', label: 'Fotografias' },
                          { id: 'pictogramas', label: 'Pictogramas' },
                          { id: 'simbolos_graficos', label: 'Símbolos gráficos' },
                          { id: 'objetos_referencia', label: 'Objetos de referência' },
                          { id: 'braille', label: 'Braille' },
                          { id: 'amplificador_voz', label: 'Amplificador de voz' },
                          { id: 'apoio_visual', label: 'Apoio visual constante' },
                          { id: 'tempo_resposta', label: 'Tempo adicional para resposta' },
                          { id: 'outros', label: 'Outros' }
                        ].map((item) => (
                          <FormField
                            key={item.id}
                            control={form.control}
                            name="recursos_comunicacao"
                            render={({ field }) => (
                              <FormItem 
                                className="flex items-center space-x-2"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(item.id)}
                                    onCheckedChange={(checked) => {
                                      const updatedValue = checked
                                        ? [...(field.value || []), item.id]
                                        : (field.value || []).filter((value: string) => value !== item.id);
                                      field.onChange(updatedValue);
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="!mt-0 font-normal">{item.label}</FormLabel>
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

          {/* Aba 7: Materiais e Recursos */}
          <TabsContent value="aba7">
            <Card>
              <CardHeader>
                <CardTitle>Adequações nos Materiais e Recursos Didáticos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="materiais_alteracoes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Há ou haverá alterações nos materiais didáticos?</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value}>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="sim" id="mat_alt_sim" />
                            <FormLabel className="font-normal cursor-pointer">Sim</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="nao" id="mat_alt_nao" />
                            <FormLabel className="font-normal cursor-pointer">Não</FormLabel>
                          </div>
                        </RadioGroup>
                      </FormControl>
                    </FormItem>
                  )}
                />

                {form.watch('materiais_alteracoes') === 'sim' && (
                  <>
                    <FormField
                      control={form.control}
                      name="materiais_tipos"
                      render={() => (
                        <FormItem>
                          <FormLabel>Tipos de alteração nos materiais</FormLabel>
                          <div className="space-y-2">
                            {[
                              { id: 'forma', label: 'Na forma de utilização' },
                              { id: 'tamanho', label: 'No tamanho' },
                              { id: 'textura', label: 'Na textura' },
                              { id: 'funcao', label: 'Na função' },
                              { id: 'disposicao', label: 'Na disposição' },
                              { id: 'posicao_aluno', label: 'Na posição do aluno' },
                              { id: 'outros', label: 'Outros' }
                            ].map((item) => (
                              <FormField
                                key={item.id}
                                control={form.control}
                                name="materiais_tipos"
                                render={({ field }) => (
                                  <FormItem 
                                    className="flex items-center space-x-2"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value?.includes(item.id)}
                                        onCheckedChange={(checked) => {
                                          const updatedValue = checked
                                            ? [...(field.value || []), item.id]
                                            : (field.value || []).filter((value: string) => value !== item.id);
                                          field.onChange(updatedValue);
                                        }}
                                      />
                                    </FormControl>
                                    <FormLabel className="!mt-0 font-normal">{item.label}</FormLabel>
                                  </FormItem>
                                )}
                              />
                            ))}
                          </div>
                        </FormItem>
                      )}
                    />

                    {form.watch('materiais_tipos')?.includes('outros') && (
                      <FormField
                        control={form.control}
                        name="materiais_outros"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Especifique outras alterações</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    )}

                    <FormField
                      control={form.control}
                      name="materiais_frequencia"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Frequência de uso dos materiais adaptados</FormLabel>
                          <FormControl>
                          <RadioGroup onValueChange={field.onChange} value={field.value}>
                            <div className="flex items-center space-x-2" onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}>
                              <RadioGroupItem value="sempre" id="freq_sempre" />
                              <FormLabel className="font-normal cursor-pointer">Sempre</FormLabel>
                            </div>
                            <div className="flex items-center space-x-2" onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}>
                              <RadioGroupItem value="frequentemente" id="freq_frequentemente" />
                              <FormLabel className="font-normal cursor-pointer">Frequentemente</FormLabel>
                            </div>
                            <div className="flex items-center space-x-2" onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}>
                              <RadioGroupItem value="ocasionalmente" id="freq_ocasionalmente" />
                              <FormLabel className="font-normal cursor-pointer">Ocasionalmente</FormLabel>
                            </div>
                            <div className="flex items-center space-x-2" onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}>
                              <RadioGroupItem value="raramente" id="freq_raramente" />
                              <FormLabel className="font-normal cursor-pointer">Raramente</FormLabel>
                            </div>
                          </RadioGroup>
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="materiais_procedencia"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Procedência do material adaptado</FormLabel>
                          <FormControl>
                          <RadioGroup onValueChange={field.onChange} value={field.value}>
                            <div className="flex items-center space-x-2" onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}>
                              <RadioGroupItem value="instituicao" id="proc_instituicao" />
                              <FormLabel className="font-normal cursor-pointer">Instituição de ensino</FormLabel>
                            </div>
                            <div className="flex items-center space-x-2" onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}>
                              <RadioGroupItem value="familia" id="proc_familia" />
                              <FormLabel className="font-normal cursor-pointer">Família</FormLabel>
                            </div>
                            <div className="flex items-center space-x-2" onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}>
                              <RadioGroupItem value="professor" id="proc_professor" />
                              <FormLabel className="font-normal cursor-pointer">Professor</FormLabel>
                            </div>
                            <div className="flex items-center space-x-2" onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}>
                              <RadioGroupItem value="clai" id="proc_clai" />
                              <FormLabel className="font-normal cursor-pointer">CLAI</FormLabel>
                            </div>
                            <div className="flex items-center space-x-2" onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}>
                              <RadioGroupItem value="saude" id="proc_saude" />
                              <FormLabel className="font-normal cursor-pointer">Serviço de saúde</FormLabel>
                            </div>
                            <div className="flex items-center space-x-2" onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}>
                              <RadioGroupItem value="assistencia_social" id="proc_assistencia" />
                              <FormLabel className="font-normal cursor-pointer">Assistência social</FormLabel>
                            </div>
                            <div className="flex items-center space-x-2" onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}>
                              <RadioGroupItem value="ong" id="proc_ong" />
                              <FormLabel className="font-normal cursor-pointer">ONG</FormLabel>
                            </div>
                            <div className="flex items-center space-x-2" onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}>
                              <RadioGroupItem value="doacao" id="proc_doacao" />
                              <FormLabel className="font-normal cursor-pointer">Doação</FormLabel>
                            </div>
                            <div className="flex items-center space-x-2" onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}>
                              <RadioGroupItem value="comprado" id="proc_comprado" />
                              <FormLabel className="font-normal cursor-pointer">Comprado pela família</FormLabel>
                            </div>
                          </RadioGroup>
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </>
                )}

                <FormField
                  control={form.control}
                  name="recursos_existentes"
                  render={() => (
                    <FormItem>
                      <FormLabel>Recursos que a instituição possui</FormLabel>
                      <div className="space-y-2 max-h-96 overflow-y-auto">
                        {[
                          { id: 'computador', label: 'Computador' },
                          { id: 'tablet', label: 'Tablet' },
                          { id: 'software_educativo', label: 'Software educativo' },
                          { id: 'livros_ampliados', label: 'Livros com fontes ampliadas' },
                          { id: 'livros_braille', label: 'Livros em Braille' },
                          { id: 'audiolivros', label: 'Audiolivros' },
                          { id: 'lupas', label: 'Lupas' },
                          { id: 'regua_leitura', label: 'Régua de leitura' },
                          { id: 'prancha_comunicacao', label: 'Prancha de comunicação' },
                          { id: 'pecs', label: 'PECS' },
                          { id: 'materiais_tateis', label: 'Materiais táteis' },
                          { id: 'jogos_adaptados', label: 'Jogos adaptados' },
                          { id: 'mobiliario_adaptado', label: 'Mobiliário adaptado (mesa, cadeira)' },
                          { id: 'apoio_pes', label: 'Apoio para pés' },
                          { id: 'rampa', label: 'Rampa de acesso' },
                          { id: 'banheiro_adaptado', label: 'Banheiro adaptado' },
                          { id: 'barras_apoio', label: 'Barras de apoio' },
                          { id: 'amplificador_som', label: 'Amplificador de som' },
                          { id: 'fm', label: 'Sistema FM' },
                          { id: 'sinalizacao_visual', label: 'Sinalização visual' },
                          { id: 'sinalizacao_tatil', label: 'Sinalização tátil' },
                          { id: 'iluminacao_adequada', label: 'Iluminação adequada' },
                          { id: 'reducao_ruido', label: 'Recursos para redução de ruído' },
                          { id: 'teclado_adaptado', label: 'Teclado adaptado' },
                          { id: 'mouse_adaptado', label: 'Mouse adaptado' },
                          { id: 'acionadores', label: 'Acionadores' },
                          { id: 'cadeira_rodas', label: 'Cadeira de rodas' },
                          { id: 'andador', label: 'Andador' },
                          { id: 'materiais_concretos', label: 'Materiais concretos (manipulativos)' },
                          { id: 'outros', label: 'Outros' }
                        ].map((item) => (
                          <FormField
                            key={item.id}
                            control={form.control}
                            name="recursos_existentes"
                            render={({ field }) => (
                              <FormItem 
                                className="flex items-center space-x-2"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(item.id)}
                                    onCheckedChange={(checked) => {
                                      const updatedValue = checked
                                        ? [...(field.value || []), item.id]
                                        : (field.value || []).filter((value: string) => value !== item.id);
                                      field.onChange(updatedValue);
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="!mt-0 font-normal">{item.label}</FormLabel>
                              </FormItem>
                            )}
                          />
                        ))}
                      </div>
                    </FormItem>
                  )}
                />

                {form.watch('recursos_existentes')?.includes('outros') && (
                  <FormField
                    control={form.control}
                    name="recursos_existentes_outros"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Especifique outros recursos existentes</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="recursos_necessarios_novos"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Demanda algum recurso que não existe na instituição?</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value}>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="sim" id="rec_novos_sim" />
                            <FormLabel className="font-normal cursor-pointer">Sim</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="nao" id="rec_novos_nao" />
                            <FormLabel className="font-normal cursor-pointer">Não</FormLabel>
                          </div>
                        </RadioGroup>
                      </FormControl>
                    </FormItem>
                  )}
                />

                {form.watch('recursos_necessarios_novos') === 'sim' && (
                  <>
                    <FormField
                      control={form.control}
                      name="recursos_necessarios_qual"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Qual recurso é necessário?</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="recursos_justificativa"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Justificativa da necessidade</FormLabel>
                          <FormControl>
                            <Textarea {...field} rows={3} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="recursos_como_obter"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Como pode ser obtido?</FormLabel>
                          <FormControl>
                            <Textarea {...field} rows={2} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="recursos_treinamento"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Necessita treinamento para utilização?</FormLabel>
                          <FormControl>
                            <Textarea {...field} rows={2} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Aba 8: Avaliação */}
          <TabsContent value="aba8">
            <Card>
              <CardHeader>
                <CardTitle>Adequações nos Processos de Avaliação</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="avaliacao_frequencia_estudante"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Frequência do estudante</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value}>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="assiduo" id="freq_assiduo" />
                            <FormLabel className="font-normal cursor-pointer">Assíduo</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="falta_pouco" id="freq_pouco" />
                            <FormLabel className="font-normal cursor-pointer">Falta pouco</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="falta_muito" id="freq_muito" />
                            <FormLabel className="font-normal cursor-pointer">Falta muito</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="irregular" id="freq_irregular" />
                            <FormLabel className="font-normal cursor-pointer">Irregular</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="evadiu" id="freq_evadiu" />
                            <FormLabel className="font-normal cursor-pointer">Evadiu-se</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="outros" id="freq_outros" />
                            <FormLabel className="font-normal cursor-pointer">Outros</FormLabel>
                          </div>
                        </RadioGroup>
                      </FormControl>
                    </FormItem>
                  )}
                />

                {form.watch('avaliacao_frequencia_estudante') === 'outros' && (
                  <FormField
                    control={form.control}
                    name="avaliacao_frequencia_outros"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Especifique</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="avaliacao_desempenho"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>O desempenho do estudante corresponde às suas expectativas?</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value}>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="sim" id="desemp_sim" />
                            <FormLabel className="font-normal cursor-pointer">Sim</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="nao" id="desemp_nao" />
                            <FormLabel className="font-normal cursor-pointer">Não</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="parcialmente" id="desemp_parcial" />
                            <FormLabel className="font-normal cursor-pointer">Parcialmente</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="supera" id="desemp_supera" />
                            <FormLabel className="font-normal cursor-pointer">Supera</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}>
                            <RadioGroupItem value="outros" id="desemp_outros" />
                            <FormLabel className="font-normal cursor-pointer">Outros</FormLabel>
                          </div>
                        </RadioGroup>
                      </FormControl>
                    </FormItem>
                  )}
                />

                {form.watch('avaliacao_desempenho') === 'outros' && (
                  <FormField
                    control={form.control}
                    name="avaliacao_desempenho_outros"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Especifique</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="avaliacao_alteracoes"
                  render={() => (
                    <FormItem>
                      <FormLabel>Alterações na avaliação</FormLabel>
                      <div className="space-y-2">
                        {[
                          { id: 'tempo_adicional', label: 'Tempo adicional' },
                          { id: 'local_separado', label: 'Avaliação em local separado' },
                          { id: 'leitura_prova', label: 'Leitura da prova por terceiros' },
                          { id: 'escriba', label: 'Uso de escriba' },
                          { id: 'oral', label: 'Avaliação oral' },
                          { id: 'pratica', label: 'Avaliação prática' },
                          { id: 'portfolio', label: 'Portfolio' },
                          { id: 'observacao', label: 'Observação contínua' },
                          { id: 'criterios_diferentes', label: 'Critérios de avaliação diferenciados' },
                          { id: 'outros', label: 'Outros' }
                        ].map((item) => (
                          <FormField
                            key={item.id}
                            control={form.control}
                            name="avaliacao_alteracoes"
                            render={({ field }) => (
                              <FormItem 
                                className="flex items-center space-x-2"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(item.id)}
                                    onCheckedChange={(checked) => {
                                      const updatedValue = checked
                                        ? [...(field.value || []), item.id]
                                        : (field.value || []).filter((value: string) => value !== item.id);
                                      field.onChange(updatedValue);
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="!mt-0 font-normal">{item.label}</FormLabel>
                              </FormItem>
                            )}
                          />
                        ))}
                      </div>
                    </FormItem>
                  )}
                />

                {form.watch('avaliacao_alteracoes')?.includes('outros') && (
                  <FormField
                    control={form.control}
                    name="avaliacao_alteracoes_outros"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Especifique outras alterações</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="avaliacao_escritas_modificacoes"
                  render={() => (
                    <FormItem>
                      <FormLabel>Modificações nas avaliações escritas</FormLabel>
                      <div className="space-y-2">
                        {[
                          { id: 'fonte_ampliada', label: 'Fonte ampliada' },
                          { id: 'espacamento_maior', label: 'Espaçamento maior entre linhas' },
                          { id: 'braille', label: 'Em Braille' },
                          { id: 'figuras_imagens', label: 'Uso de figuras e imagens' },
                          { id: 'questoes_reduzidas', label: 'Número reduzido de questões' },
                          { id: 'questoes_objetivas', label: 'Preferencialmente questões objetivas' },
                          { id: 'enunciados_simples', label: 'Enunciados simplificados' },
                          { id: 'multipla_escolha', label: 'Múltipla escolha ao invés de dissertativa' },
                          { id: 'complementacao', label: 'Complementação ao invés de produção de texto' },
                          { id: 'cores_destaque', label: 'Uso de cores para destacar informações' },
                          { id: 'audiovisual', label: 'Material audiovisual complementar' },
                          { id: 'outros', label: 'Outros' }
                        ].map((item) => (
                          <FormField
                            key={item.id}
                            control={form.control}
                            name="avaliacao_escritas_modificacoes"
                            render={({ field }) => (
                              <FormItem 
                                className="flex items-center space-x-2"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(item.id)}
                                    onCheckedChange={(checked) => {
                                      const updatedValue = checked
                                        ? [...(field.value || []), item.id]
                                        : (field.value || []).filter((value: string) => value !== item.id);
                                      field.onChange(updatedValue);
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="!mt-0 font-normal">{item.label}</FormLabel>
                              </FormItem>
                            )}
                          />
                        ))}
                      </div>
                    </FormItem>
                  )}
                />

                {form.watch('avaliacao_escritas_modificacoes')?.includes('outros') && (
                  <FormField
                    control={form.control}
                    name="avaliacao_escritas_outros"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Especifique outras modificações</FormLabel>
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

          {/* Aba 9: Serviços Extraclasse */}
          <TabsContent value="aba9">
            <Card>
              <CardHeader>
                <CardTitle>Serviços Extraclasse</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="servicos_extraclasse"
                  render={() => (
                    <FormItem>
                      <FormLabel>O estudante recebe algum dos seguintes serviços?</FormLabel>
                      <div className="space-y-2">
                        {[
                          { id: 'atendimento_educacional', label: 'Atendimento Educacional Especializado (AEE)' },
                          { id: 'terapias', label: 'Terapias (fonoaudiologia, fisioterapia, terapia ocupacional, psicologia)' },
                          { id: 'assistencia_social', label: 'Acompanhamento de assistência social' },
                          { id: 'outros', label: 'Outros' }
                        ].map((item) => (
                          <FormField
                            key={item.id}
                            control={form.control}
                            name="servicos_extraclasse"
                            render={({ field }) => (
                              <FormItem 
                                className="flex items-center space-x-2"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(item.id)}
                                    onCheckedChange={(checked) => {
                                      const updatedValue = checked
                                        ? [...(field.value || []), item.id]
                                        : (field.value || []).filter((value: string) => value !== item.id);
                                      field.onChange(updatedValue);
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="!mt-0 font-normal">{item.label}</FormLabel>
                              </FormItem>
                            )}
                          />
                        ))}
                      </div>
                    </FormItem>
                  )}
                />

                {form.watch('servicos_extraclasse')?.includes('outros') && (
                  <FormField
                    control={form.control}
                    name="servicos_extraclasse_outros"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Especifique outros serviços</FormLabel>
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

          {/* Aba 10: Prazo para Avaliação */}
          <TabsContent value="aba10">
            <Card>
              <CardHeader>
                <CardTitle>Prazo para Avaliação do PEI</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="periodicidade_avaliacao"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Periodicidade da avaliação do PEI</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value}>
                          <div className="flex items-center space-x-2" onClick={(e) => e.preventDefault()}>
                            <RadioGroupItem value="mensal" id="period_mensal" />
                            <FormLabel className="font-normal cursor-pointer">Mensal</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => e.preventDefault()}>
                            <RadioGroupItem value="bimestral" id="period_bimestral" />
                            <FormLabel className="font-normal cursor-pointer">Bimestral</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => e.preventDefault()}>
                            <RadioGroupItem value="trimestral" id="period_trimestral" />
                            <FormLabel className="font-normal cursor-pointer">Trimestral</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => e.preventDefault()}>
                            <RadioGroupItem value="semestral" id="period_semestral" />
                            <FormLabel className="font-normal cursor-pointer">Semestral</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2" onClick={(e) => e.preventDefault()}>
                            <RadioGroupItem value="anual" id="period_anual" />
                            <FormLabel className="font-normal cursor-pointer">Anual</FormLabel>
                          </div>
                        </RadioGroup>
                      </FormControl>
                     </FormItem>
                  )}
                />

                <Alert className="mt-4">
                  <InfoIcon className="h-4 w-4" />
                  <AlertDescription>
                    Ao definir a periodicidade, será criado automaticamente um lembrete de avaliação. Você será notificado quando o prazo se aproximar.
                  </AlertDescription>
                </Alert>

                <FormField
                  control={form.control}
                  name="dias_aviso_antecipado"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Avisar com quantos dias de antecedência?</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          min="1" 
                          max="30" 
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value))}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        </div>
      </form>
    </FormProvider>
  );
};
