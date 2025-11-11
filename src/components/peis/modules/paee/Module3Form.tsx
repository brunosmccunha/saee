import { useForm } from "react-hook-form";
import { useEffect } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { DateInputBR } from "@/components/ui/date-input-br";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { InfoIcon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";

interface Module4FormProps {
  data: any;
  onSave: (data: any) => void;
}

export const Module3Form = ({ data, onSave }: Module4FormProps) => {
  const form = useForm({
    defaultValues: data || {
      // Responsáveis/Familiares (movido do Módulo 3)
      responsaveis: [],
      
      membros_convivem: [],
      possui_irmaos: "",
      quantidade_irmaos: "",
      irmaos_mais_velhos: "",
      irmaos_mais_novos: "",
      irmao_afinidade_nome: "",
      irmao_afinidade_data_nascimento: "",
      irmao_afinidade_genero: "",
      irmao_afinidade_genero_outro: "",
      identificacao_familiar: "",
      identificacao_quem: "",
      relacao_negativa: "",
      relacao_negativa_quem: "",
      convivencia_pais: "",
      acompanhamento_psicologico: "",
      acompanhamento_grau_parentesco: "",
      acompanhamento_concluido: "",
      outras_deficiencias: "",
      outras_deficiencias_qual: "",
      outras_deficiencias_grau_parentesco: "",
      falecimento_recente: "",
      falecimento_causa: "",
      falecimento_grau_parentesco: "",
      expectativa_realizacoes: "",
      postura_desafios: "",
      atencao_autonomia: "",
      relacionamento_irmaos: "",
      renda_familiar: "",
      acesso_livros: "",
      acesso_internet: "",
      acesso_televisao: "",
      acesso_outras_fontes: "",
      acesso_outras_qual: "",
      saneamento_basico: "",
      banheiro: "",
      computadores: "",
      celulares: "",
      alteracao_desenvolvimento: "",
      alteracao_idade: "",
      alteracao_qual: "",
      acompanhamento_desenvolvimento: "",
      responsavel_higiene: "",
      responsavel_alimentacao: "",
      responsavel_saude: "",
      responsavel_estudos: "",
      responsavel_locomocao: "",
      diagnostico_deficiencia_tea: "",
      tipo_deficiencia: [],
      profissional_atestou: [],
      outra_hipotese_diagnostica: "",
      outra_hipotese_qual: "",
      usa_medicamento: "",
      medicamentos_quais: "",
      medicamento_efeitos_conduta: "",
      medicamento_efeitos_concentracao: "",
      cuidados_instituicao: "",
      cuidados_quais: "",
      alergias: "",
      alergias_quais: "",
      faz_acompanhamento: "",
      acompanhamento_quais: "",
      acompanhamento_profissional: "",
      acompanhamento_especificidade: "",
      acompanhamento_local: "",
      acompanhamento_inicio: "",
      acompanhamento_termino: "",
      acompanhamento_contato: "",
      expectativas_desenvolvimento: "",
      nivel_participacao: "",
      envolvimento_projetos: "",
      participa_reunioes: "",
      participa_comemorações: "",
      faz_visitas: "",
      consciencia_direitos: "",
      exige_garantia: "",
      interesse_artistico: "",
      interesse_artistico_qual: "",
      sair_sozinho: "",
      atividade_fisica: "",
      atividade_fisica_qual: "",
      maior_desejo: "",
      objetivos_educacionais: "",
      dificuldades_facilidades: "",
      recursos_apoio: "",
      sugestao_auxiliar: ""
    }
  });

  // Atualizar estado do PAEEModules quando usuário preencher
  useEffect(() => {
    const subscription = form.watch((value) => {
      onSave(value);
    });
    return () => subscription.unsubscribe();
  }, [form, onSave]);

  return (
    <Form {...form}>
      <form className="space-y-6">
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Preencha as informações sobre a família e o desenvolvimento do estudante. Os dados são salvos ao clicar em "Próximo" ou "Anterior".
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="tab1" className="w-full">
          <TabsList className="grid w-full grid-cols-1 lg:grid-cols-3 bg-muted/50 p-1.5 rounded-lg h-auto gap-1">
            <TabsTrigger 
              value="tab1"
              className="data-[state=active]:bg-background data-[state=active]:shadow-md data-[state=active]:text-foreground font-medium transition-all rounded-md"
            >
              Perfil Sociocultural da Família
            </TabsTrigger>
            <TabsTrigger 
              value="tab2"
              className="data-[state=active]:bg-background data-[state=active]:shadow-md data-[state=active]:text-foreground font-medium transition-all rounded-md"
            >
              Desenvolvimento do Estudante
            </TabsTrigger>
            <TabsTrigger 
              value="tab3"
              className="data-[state=active]:bg-background data-[state=active]:shadow-md data-[state=active]:text-foreground font-medium transition-all rounded-md"
            >
              Considerações sobre Escolarização
            </TabsTrigger>
          </TabsList>

          <TabsContent value="tab1" className="space-y-6 mt-6">
            {/* Responsáveis/Familiares (movido do Módulo 3) */}
            <div className="space-y-4 border-b pb-6">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-lg">Responsáveis/Familiares</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const current = form.getValues('responsaveis') || [];
                    form.setValue('responsaveis', [
                      ...current,
                      {
                        grau_parentesco: '',
                        nome: '',
                        cpf: '',
                        telefone: '',
                        email: '',
                        profissao: '',
                        escolaridade: ''
                      }
                    ]);
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Familiar
                </Button>
              </div>

              {(form.watch('responsaveis') || []).map((_, index) => (
                <div key={index} className="p-4 border rounded-lg space-y-4 relative">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => {
                      const current = form.getValues('responsaveis') || [];
                      form.setValue('responsaveis', current.filter((_, i) => i !== index));
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name={`responsaveis.${index}.grau_parentesco`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Grau de Parentesco *</FormLabel>
                          <Select value={field.value} onValueChange={field.onChange}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Mãe">Mãe</SelectItem>
                              <SelectItem value="Pai">Pai</SelectItem>
                              <SelectItem value="Avó">Avó</SelectItem>
                              <SelectItem value="Avô">Avô</SelectItem>
                              <SelectItem value="Tia">Tia</SelectItem>
                              <SelectItem value="Tio">Tio</SelectItem>
                              <SelectItem value="Irmã">Irmã</SelectItem>
                              <SelectItem value="Irmão">Irmão</SelectItem>
                              <SelectItem value="Outro">Outro</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />
                    
                    {form.watch(`responsaveis.${index}.grau_parentesco`) === 'Outro' && (
                      <FormField
                        control={form.control}
                        name={`responsaveis.${index}.grau_parentesco_outro`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Especifique o grau de parentesco</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Digite..." />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    )}

                    <FormField
                      control={form.control}
                      name={`responsaveis.${index}.nome`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nome Completo *</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`responsaveis.${index}.cpf`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>CPF *</FormLabel>
                          <FormControl>
                            <Input {...field} maxLength={14} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`responsaveis.${index}.telefone`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Telefone *</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`responsaveis.${index}.email`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>E-mail</FormLabel>
                          <FormControl>
                            <Input {...field} type="email" />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`responsaveis.${index}.profissao`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Profissão</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`responsaveis.${index}.escolaridade`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Escolaridade</FormLabel>
                          <Select value={field.value} onValueChange={field.onChange}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Fundamental Incompleto">Fundamental Incompleto</SelectItem>
                              <SelectItem value="Fundamental Completo">Fundamental Completo</SelectItem>
                              <SelectItem value="Médio Incompleto">Médio Incompleto</SelectItem>
                              <SelectItem value="Médio Completo">Médio Completo</SelectItem>
                              <SelectItem value="Superior Incompleto">Superior Incompleto</SelectItem>
                              <SelectItem value="Superior Completo">Superior Completo</SelectItem>
                              <SelectItem value="Pós-graduação">Pós-graduação</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              ))}

              {(!form.watch('responsaveis') || form.watch('responsaveis').length === 0) && (
                <Alert>
                  <InfoIcon className="h-4 w-4" />
                  <AlertDescription>
                    Clique em "Adicionar Familiar" para cadastrar os responsáveis do estudante.
                  </AlertDescription>
                </Alert>
              )}
            </div>

            <div className="space-y-4 border-b pb-6">
              <h3 className="text-lg font-semibold">Composição Familiar</h3>

              <FormField
                control={form.control}
                name="membros_convivem"
                render={() => (
                  <FormItem>
                    <FormLabel>Com quem o estudante convive?</FormLabel>
                    <div className="grid grid-cols-2 gap-3 mt-2">
                      {['Mãe', 'Pai', 'Avó', 'Avô', 'Irmãos', 'Tios', 'Outros'].map((membro) => (
                        <FormField
                          key={membro}
                          control={form.control}
                          name="membros_convivem"
                          render={({ field }) => (
                            <FormItem className="flex items-center space-x-2 space-y-0">
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(membro)}
                                  onCheckedChange={(checked) => {
                                    const current = field.value || [];
                                    field.onChange(
                                      checked
                                        ? [...current, membro]
                                        : current.filter((v) => v !== membro)
                                    );
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal cursor-pointer">{membro}</FormLabel>
                            </FormItem>
                          )}
                        />
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {form.watch('membros_convivem')?.includes('Outros') && (
                <FormField
                  control={form.control}
                  name="membros_convivem_outros"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Especifique outros membros</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Digite..." />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="possui_irmaos"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Possui irmãos?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="irmaos-sim" />
                          <Label htmlFor="irmaos-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="irmaos-nao" />
                          <Label htmlFor="irmaos-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('possui_irmaos') === 'sim' && (
                <>
                  <FormField
                    control={form.control}
                    name="quantidade_irmaos"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantos irmãos?</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="irmaos_mais_velhos"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Irmãos mais velhos</FormLabel>
                          <FormControl>
                            <Input {...field} type="number" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="irmaos_mais_novos"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Irmãos mais novos</FormLabel>
                          <FormControl>
                            <Input {...field} type="number" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="space-y-4 p-4 bg-muted rounded-lg">
                    <h4 className="font-medium">Irmão com maior afinidade</h4>
                    
                    <FormField
                      control={form.control}
                      name="irmao_afinidade_nome"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nome</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="irmao_afinidade_data_nascimento"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Data de nascimento</FormLabel>
                            <FormControl>
                              <DateInputBR {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="irmao_afinidade_genero"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Gênero</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Masculino">Masculino</SelectItem>
                                <SelectItem value="Feminino">Feminino</SelectItem>
                                <SelectItem value="Prefiro não informar">Prefiro não informar</SelectItem>
                                <SelectItem value="Outro">Outro</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    {form.watch('irmao_afinidade_genero') === 'Outro' && (
                      <FormField
                        control={form.control}
                        name="irmao_afinidade_genero_outro"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Especifique o gênero</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Digite..." />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="space-y-4 border-b pb-6">
              <h3 className="text-lg font-semibold">Dinâmica Familiar</h3>

              <FormField
                control={form.control}
                name="identificacao_familiar"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>O estudante se identifica com algum membro da família?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="ident-sim" />
                          <Label htmlFor="ident-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="ident-nao" />
                          <Label htmlFor="ident-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('identificacao_familiar') === 'sim' && (
                <FormField
                  control={form.control}
                  name="identificacao_quem"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Com quem?</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="relacao_negativa"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Há alguma relação negativa com algum membro?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="neg-sim" />
                          <Label htmlFor="neg-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="neg-nao" />
                          <Label htmlFor="neg-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('relacao_negativa') === 'sim' && (
                <FormField
                  control={form.control}
                  name="relacao_negativa_quem"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Com quem?</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="convivencia_pais"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Como é a convivência entre os pais?</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="acompanhamento_psicologico"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Algum membro da família faz acompanhamento psicológico?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="psico-sim" />
                          <Label htmlFor="psico-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="psico-nao" />
                          <Label htmlFor="psico-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('acompanhamento_psicologico') === 'sim' && (
                <>
                  <FormField
                    control={form.control}
                    name="acompanhamento_grau_parentesco"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Grau de parentesco</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="acompanhamento_concluido"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>O acompanhamento foi concluído?</FormLabel>
                        <FormControl>
                          <RadioGroup onValueChange={field.onChange} value={field.value}>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="sim" id="concl-sim" />
                              <Label htmlFor="concl-sim">Sim</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="nao" id="concl-nao" />
                              <Label htmlFor="concl-nao">Não</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="em_andamento" id="concl-andamento" />
                              <Label htmlFor="concl-andamento">Em andamento</Label>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              <FormField
                control={form.control}
                name="outras_deficiencias"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Há outras pessoas com deficiência na família?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="def-sim" />
                          <Label htmlFor="def-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="def-nao" />
                          <Label htmlFor="def-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('outras_deficiencias') === 'sim' && (
                <>
                  <FormField
                    control={form.control}
                    name="outras_deficiencias_qual"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Qual deficiência?</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="outras_deficiencias_grau_parentesco"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Grau de parentesco</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              <FormField
                control={form.control}
                name="falecimento_recente"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Houve falecimento recente na família?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="falec-sim" />
                          <Label htmlFor="falec-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="falec-nao" />
                          <Label htmlFor="falec-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('falecimento_recente') === 'sim' && (
                <>
                  <FormField
                    control={form.control}
                    name="falecimento_causa"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Causa do falecimento</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="falecimento_grau_parentesco"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Grau de parentesco</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}
            </div>

            <div className="space-y-4 border-b pb-6">
              <h3 className="text-lg font-semibold">Expectativas e Postura Familiar</h3>

              <FormField
                control={form.control}
                name="expectativa_realizacoes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quais as expectativas da família em relação às realizações do estudante?</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="postura_desafios"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Como a família lida com os desafios do estudante?</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="atencao_autonomia"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>A família estimula a atenção e autonomia do estudante?</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="relacionamento_irmaos"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Como é o relacionamento entre os irmãos?</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Condições Socioeconômicas</h3>

              <FormField
                control={form.control}
                name="renda_familiar"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Renda familiar</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="ate_1">Até 1 salário mínimo</SelectItem>
                        <SelectItem value="1_a_3">1 a 3 salários mínimos</SelectItem>
                        <SelectItem value="3_a_5">3 a 5 salários mínimos</SelectItem>
                        <SelectItem value="5_a_10">5 a 10 salários mínimos</SelectItem>
                        <SelectItem value="acima_10">Acima de 10 salários mínimos</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-3">
                <Label>Acesso a recursos culturais e tecnológicos</Label>
                
                <FormField
                  control={form.control}
                  name="acesso_livros"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Livros</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value}>
                          <div className="flex gap-4">
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="sim" id="livros-sim" />
                              <Label htmlFor="livros-sim">Sim</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="nao" id="livros-nao" />
                              <Label htmlFor="livros-nao">Não</Label>
                            </div>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="acesso_internet"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Internet</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value}>
                          <div className="flex gap-4">
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="sim" id="internet-sim" />
                              <Label htmlFor="internet-sim">Sim</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="nao" id="internet-nao" />
                              <Label htmlFor="internet-nao">Não</Label>
                            </div>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="acesso_televisao"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Televisão</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value}>
                          <div className="flex gap-4">
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="sim" id="tv-sim" />
                              <Label htmlFor="tv-sim">Sim</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="nao" id="tv-nao" />
                              <Label htmlFor="tv-nao">Não</Label>
                            </div>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="acesso_outras_fontes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Outras fontes</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value}>
                          <div className="flex gap-4">
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="sim" id="outras-sim" />
                              <Label htmlFor="outras-sim">Sim</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="nao" id="outras-nao" />
                              <Label htmlFor="outras-nao">Não</Label>
                            </div>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {form.watch('acesso_outras_fontes') === 'sim' && (
                  <FormField
                    control={form.control}
                    name="acesso_outras_qual"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quais?</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>

              <FormField
                control={form.control}
                name="saneamento_basico"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Possui saneamento básico?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex gap-4">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="sim" id="sanea-sim" />
                            <Label htmlFor="sanea-sim">Sim</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="nao" id="sanea-nao" />
                            <Label htmlFor="sanea-nao">Não</Label>
                          </div>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="banheiro"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantidade de banheiros</FormLabel>
                    <FormControl>
                      <Input {...field} type="number" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="computadores"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantidade de computadores</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="celulares"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantidade de celulares</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="tab2" className="space-y-6 mt-6">
            <div className="space-y-4 border-b pb-6">
              <h3 className="text-lg font-semibold">Primeiros Anos</h3>

              <FormField
                control={form.control}
                name="alteracao_desenvolvimento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Houve alguma alteração no desenvolvimento do estudante nos primeiros anos de vida?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="alter-sim" />
                          <Label htmlFor="alter-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="alter-nao" />
                          <Label htmlFor="alter-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('alteracao_desenvolvimento') === 'sim' && (
                <>
                  <FormField
                    control={form.control}
                    name="alteracao_idade"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Com que idade?</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="alteracao_qual"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Qual alteração?</FormLabel>
                        <FormControl>
                          <Textarea {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              <FormField
                control={form.control}
                name="acompanhamento_desenvolvimento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Houve acompanhamento?</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sim">Sim</SelectItem>
                        <SelectItem value="nao">Não</SelectItem>
                        <SelectItem value="incompleto">Incompleto</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4 border-b pb-6">
              <h3 className="text-lg font-semibold">Responsável pelos Cuidados</h3>

              {[
                { name: 'responsavel_higiene', label: 'Higiene' },
                { name: 'responsavel_alimentacao', label: 'Alimentação' },
                { name: 'responsavel_saude', label: 'Saúde' },
                { name: 'responsavel_estudos', label: 'Estudos' },
                { name: 'responsavel_locomocao', label: 'Locomoção' }
              ].map((item) => (
                <FormField
                  key={item.name}
                  control={form.control}
                  name={item.name}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{item.label}</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value}>
                          <div className="flex flex-wrap gap-4">
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="mae" id={`${item.name}-mae`} />
                              <Label htmlFor={`${item.name}-mae`}>Mãe</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="pai" id={`${item.name}-pai`} />
                              <Label htmlFor={`${item.name}-pai`}>Pai</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="avo" id={`${item.name}-avo`} />
                              <Label htmlFor={`${item.name}-avo`}>Avó/Avô</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="cuidador" id={`${item.name}-cuidador`} />
                              <Label htmlFor={`${item.name}-cuidador`}>Cuidador</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="sozinho" id={`${item.name}-sozinho`} />
                              <Label htmlFor={`${item.name}-sozinho`}>Faz sozinho</Label>
                            </div>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
            </div>

            <div className="space-y-4 border-b pb-6">
              <h3 className="text-lg font-semibold">Condições de Saúde Geral</h3>

              <FormField
                control={form.control}
                name="diagnostico_deficiencia_tea"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>O estudante possui diagnóstico de deficiência ou TEA?</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sim">Sim</SelectItem>
                        <SelectItem value="nao">Não</SelectItem>
                        <SelectItem value="sim_mas_nao_sei">Sim, mas não sei qual</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {(form.watch('diagnostico_deficiencia_tea') === 'sim' || form.watch('diagnostico_deficiencia_tea') === 'sim_mas_nao_sei') && (
                <>
                  <FormField
                    control={form.control}
                    name="tipo_deficiencia"
                    render={() => (
                      <FormItem>
                        <FormLabel>Tipo de deficiência/TEA</FormLabel>
                        <div className="grid grid-cols-2 gap-3 mt-2">
                          {['Intelectual', 'Física', 'Visual', 'Auditiva', 'Múltipla', 'TEA', 'Outras'].map((tipo) => (
                            <FormField
                              key={tipo}
                              control={form.control}
                              name="tipo_deficiencia"
                              render={({ field }) => (
                                <FormItem className="flex items-center space-x-2 space-y-0">
                                  <FormControl>
                                    <Checkbox
                                      checked={field.value?.includes(tipo)}
                                      onCheckedChange={(checked) => {
                                        const current = field.value || [];
                                        field.onChange(
                                          checked
                                            ? [...current, tipo]
                                            : current.filter((v) => v !== tipo)
                                        );
                                      }}
                                    />
                                  </FormControl>
                                  <FormLabel className="font-normal cursor-pointer">{tipo}</FormLabel>
                                </FormItem>
                              )}
                            />
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="profissional_atestou"
                    render={() => (
                      <FormItem>
                        <FormLabel>Profissional que atestou</FormLabel>
                        <div className="grid grid-cols-2 gap-3 mt-2">
                          {['Médico', 'Psicólogo', 'Neurologista', 'Psiquiatra', 'Outros'].map((prof) => (
                            <FormField
                              key={prof}
                              control={form.control}
                              name="profissional_atestou"
                              render={({ field }) => (
                                <FormItem className="flex items-center space-x-2 space-y-0">
                                  <FormControl>
                                    <Checkbox
                                      checked={field.value?.includes(prof)}
                                      onCheckedChange={(checked) => {
                                        const current = field.value || [];
                                        field.onChange(
                                          checked
                                            ? [...current, prof]
                                            : current.filter((v) => v !== prof)
                                        );
                                      }}
                                    />
                                  </FormControl>
                                  <FormLabel className="font-normal cursor-pointer">{prof}</FormLabel>
                                </FormItem>
                              )}
                            />
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              <FormField
                control={form.control}
                name="outra_hipotese_diagnostica"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Existe outra hipótese diagnóstica além da já informada?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="outra-hipotese-sim" />
                          <Label htmlFor="outra-hipotese-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="outra-hipotese-nao" />
                          <Label htmlFor="outra-hipotese-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('outra_hipotese_diagnostica') === 'sim' && (
                <FormField
                  control={form.control}
                  name="outra_hipotese_qual"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Qual?</FormLabel>
                      <FormControl>
                        <Textarea {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>

            <div className="space-y-4 border-b pb-6">
              <h3 className="text-lg font-semibold">Medicação</h3>

              <FormField
                control={form.control}
                name="usa_medicamento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>O estudante usa algum medicamento?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="medic-sim" />
                          <Label htmlFor="medic-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="medic-nao" />
                          <Label htmlFor="medic-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('usa_medicamento') === 'sim' && (
                <>
                  <FormField
                    control={form.control}
                    name="medicamentos_quais"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quais medicamentos?</FormLabel>
                        <FormControl>
                          <Textarea {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="medicamento_efeitos_conduta"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Efeitos na conduta</FormLabel>
                        <FormControl>
                          <Textarea {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="medicamento_efeitos_concentracao"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Efeitos na concentração</FormLabel>
                        <FormControl>
                          <Textarea {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              <FormField
                control={form.control}
                name="cuidados_instituicao"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Há cuidados que a instituição deve ter?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="cuid-sim" />
                          <Label htmlFor="cuid-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="cuid-nao" />
                          <Label htmlFor="cuid-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('cuidados_instituicao') === 'sim' && (
                <FormField
                  control={form.control}
                  name="cuidados_quais"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quais cuidados?</FormLabel>
                      <FormControl>
                        <Textarea {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="alergias"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Possui alergias?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="alergia-sim" />
                          <Label htmlFor="alergia-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="alergia-nao" />
                          <Label htmlFor="alergia-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('alergias') === 'sim' && (
                <FormField
                  control={form.control}
                  name="alergias_quais"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quais alergias?</FormLabel>
                      <FormControl>
                        <Textarea {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Acompanhamento Terapêutico</h3>

              <FormField
                control={form.control}
                name="faz_acompanhamento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>O estudante faz algum acompanhamento terapêutico?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="terap-sim" />
                          <Label htmlFor="terap-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="terap-nao" />
                          <Label htmlFor="terap-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('faz_acompanhamento') === 'sim' && (
                <>
                  <FormField
                    control={form.control}
                    name="acompanhamento_quais"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quais acompanhamentos?</FormLabel>
                        <FormControl>
                          <Textarea {...field} placeholder="Ex: Psicologia, Fonoaudiologia, Terapia Ocupacional..." />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="acompanhamento_profissional"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome do profissional</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="acompanhamento_especificidade"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Especificidade do atendimento</FormLabel>
                        <FormControl>
                          <Textarea {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="acompanhamento_local"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Local do atendimento</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="acompanhamento_inicio"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Data de início</FormLabel>
                          <FormControl>
                            <DateInputBR {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="acompanhamento_termino"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Data de término (se houver)</FormLabel>
                          <FormControl>
                            <DateInputBR {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="acompanhamento_contato"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contato do profissional/instituição</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Telefone ou e-mail" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}
            </div>
          </TabsContent>

          <TabsContent value="tab3" className="space-y-6 mt-6">
            <div className="space-y-4 border-b pb-6">
              <h3 className="text-lg font-semibold">Expectativas sobre o Desenvolvimento</h3>

              <FormField
                control={form.control}
                name="expectativas_desenvolvimento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quais as expectativas da família sobre o desenvolvimento do estudante?</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4 border-b pb-6">
              <h3 className="text-lg font-semibold">Participação Familiar</h3>

              <FormField
                control={form.control}
                name="nivel_participacao"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Como você avalia o nível de participação da família na vida escolar?</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="muito_participativa">Muito participativa</SelectItem>
                        <SelectItem value="participativa">Participativa</SelectItem>
                        <SelectItem value="pouco_participativa">Pouco participativa</SelectItem>
                        <SelectItem value="nao_participativa">Não participativa</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="envolvimento_projetos"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>A família se envolve em projetos da escola?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex gap-4">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="sim" id="proj-sim" />
                            <Label htmlFor="proj-sim">Sim</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="nao" id="proj-nao" />
                            <Label htmlFor="proj-nao">Não</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="as_vezes" id="proj-vezes" />
                            <Label htmlFor="proj-vezes">Às vezes</Label>
                          </div>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="participa_reunioes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Participa de reuniões?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex gap-4">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="sim" id="reun-sim" />
                            <Label htmlFor="reun-sim">Sim</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="nao" id="reun-nao" />
                            <Label htmlFor="reun-nao">Não</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="as_vezes" id="reun-vezes" />
                            <Label htmlFor="reun-vezes">Às vezes</Label>
                          </div>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="participa_comemorações"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Participa de comemorações?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex gap-4">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="sim" id="comem-sim" />
                            <Label htmlFor="comem-sim">Sim</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="nao" id="comem-nao" />
                            <Label htmlFor="comem-nao">Não</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="as_vezes" id="comem-vezes" />
                            <Label htmlFor="comem-vezes">Às vezes</Label>
                          </div>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="faz_visitas"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Faz visitas à escola?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex gap-4">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="sim" id="visit-sim" />
                            <Label htmlFor="visit-sim">Sim</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="nao" id="visit-nao" />
                            <Label htmlFor="visit-nao">Não</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="as_vezes" id="visit-vezes" />
                            <Label htmlFor="visit-vezes">Às vezes</Label>
                          </div>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4 border-b pb-6">
              <h3 className="text-lg font-semibold">Consciência de Direitos</h3>

              <FormField
                control={form.control}
                name="consciencia_direitos"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>A família tem consciência dos direitos do estudante?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex gap-4">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="sim" id="dir-sim" />
                            <Label htmlFor="dir-sim">Sim</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="nao" id="dir-nao" />
                            <Label htmlFor="dir-nao">Não</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="parcialmente" id="dir-parc" />
                            <Label htmlFor="dir-parc">Parcialmente</Label>
                          </div>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="exige_garantia"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>A família exige a garantia desses direitos?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex gap-4">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="sim" id="gar-sim" />
                            <Label htmlFor="gar-sim">Sim</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="nao" id="gar-nao" />
                            <Label htmlFor="gar-nao">Não</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="as_vezes" id="gar-vezes" />
                            <Label htmlFor="gar-vezes">Às vezes</Label>
                          </div>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4 border-b pb-6">
              <h3 className="text-lg font-semibold">Interesses e Atividades</h3>

              <FormField
                control={form.control}
                name="interesse_artistico"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>O estudante tem interesse artístico?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="art-sim" />
                          <Label htmlFor="art-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="art-nao" />
                          <Label htmlFor="art-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('interesse_artistico') === 'sim' && (
                <FormField
                  control={form.control}
                  name="interesse_artistico_qual"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Qual interesse?</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="sair_sozinho"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>O estudante sai sozinho?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex gap-4">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="sim" id="sair-sim" />
                            <Label htmlFor="sair-sim">Sim</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="nao" id="sair-nao" />
                            <Label htmlFor="sair-nao">Não</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="as_vezes" id="sair-vezes" />
                            <Label htmlFor="sair-vezes">Às vezes</Label>
                          </div>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="atividade_fisica"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pratica atividade física?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="fis-sim" />
                          <Label htmlFor="fis-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="fis-nao" />
                          <Label htmlFor="fis-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('atividade_fisica') === 'sim' && (
                <FormField
                  control={form.control}
                  name="atividade_fisica_qual"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Qual atividade?</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="maior_desejo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Qual o maior desejo do estudante?</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Considerações Finais sobre Escolarização</h3>

              <FormField
                control={form.control}
                name="objetivos_educacionais"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quais os objetivos educacionais para o estudante?</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dificuldades_facilidades"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Principais dificuldades e facilidades observadas</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="recursos_apoio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recursos de apoio necessários</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="sugestao_auxiliar"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sugestões para auxiliar no processo educacional</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </TabsContent>
        </Tabs>

        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Os dados são salvos automaticamente conforme você preenche.
          </AlertDescription>
        </Alert>
      </form>
    </Form>
  );
};
