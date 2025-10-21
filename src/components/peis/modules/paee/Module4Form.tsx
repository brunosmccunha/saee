import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Module4FormProps {
  data: any;
  onSave: (data: any) => void;
}

const escolaridadeOptions = [
  "Ensino Fundamental Incompleto",
  "Ensino Fundamental Completo",
  "Ensino Médio Incompleto",
  "Ensino Médio Completo",
  "Ensino Superior Incompleto",
  "Ensino Superior Completo",
  "Pós-graduação",
  "Mestrado",
  "Doutorado"
];

const membrosConvivenciaOptions = [
  { id: "mae", label: "Mãe" },
  { id: "pai", label: "Pai" },
  { id: "madrasta", label: "Madrasta" },
  { id: "padrasto", label: "Padrasto" },
  { id: "irmaos", label: "Irmãos" },
  { id: "avo", label: "Avó" },
  { id: "avô", label: "Avô" },
  { id: "outros", label: "Outros" }
];

const tiposDeficiencia = [
  { id: "baixa_visao", label: "Baixa Visão" },
  { id: "cegueira", label: "Cegueira" },
  { id: "visao_monocular", label: "Visão monocular" },
  { id: "deficiencia_auditiva", label: "Deficiência Auditiva" },
  { id: "surdez", label: "Surdez" },
  { id: "surdocegueira", label: "Surdocegueira" },
  { id: "deficiencia_fisica", label: "Deficiência Física" },
  { id: "deficiencia_intelectual", label: "Deficiência Intelectual" },
  { id: "deficiencia_multipla", label: "Deficiência Múltipla" },
  { id: "autismo", label: "Autismo" },
  { id: "outros", label: "Outros" }
];

const profissionaisDiagnostico = [
  { id: "medico", label: "Médico" },
  { id: "psicologo", label: "Psicólogo" },
  { id: "fonoaudiologo", label: "Fonoaudiólogo" },
  { id: "terapeuta_ocupacional", label: "Terapeuta Ocupacional" },
  { id: "fisioterapeuta", label: "Fisioterapeuta" },
  { id: "outro", label: "Outro" }
];

export const Module4Form = ({ data, onSave }: Module4FormProps) => {
  const form = useForm({
    defaultValues: {
      responsavel1_nome: data?.responsavel1_nome || "",
      responsavel1_escolaridade: data?.responsavel1_escolaridade || "",
      responsavel1_ocupacao: data?.responsavel1_ocupacao || "",
      responsavel1_telefones: data?.responsavel1_telefones || "",
      responsavel1_email: data?.responsavel1_email || "",
      membros_convivencia: data?.membros_convivencia || [],
      membros_convivencia_outros: data?.membros_convivencia_outros || "",
      identificacao_familiar: data?.identificacao_familiar || "",
      identificacao_quem: data?.identificacao_quem || "",
      relacao_negativa: data?.relacao_negativa || "",
      relacao_negativa_quem: data?.relacao_negativa_quem || "",
      possui_irmaos: data?.possui_irmaos || "",
      quantidade_irmaos: data?.quantidade_irmaos || "",
      irmaos_mais_velhos: data?.irmaos_mais_velhos || false,
      irmaos_mais_novos: data?.irmaos_mais_novos || false,
      irmao_afinidade_nome: data?.irmao_afinidade_nome || "",
      irmao_afinidade_nascimento: data?.irmao_afinidade_nascimento || "",
      irmao_afinidade_genero: data?.irmao_afinidade_genero || "",
      convivencia_pais: data?.convivencia_pais || "",
      acompanhamento_psicologico: data?.acompanhamento_psicologico || "",
      acompanhamento_grau_parentesco: data?.acompanhamento_grau_parentesco || "",
      acompanhamento_concluiu: data?.acompanhamento_concluiu || "",
      familia_deficiencia: data?.familia_deficiencia || "",
      familia_deficiencia_qual: data?.familia_deficiencia_qual || "",
      familia_deficiencia_parentesco: data?.familia_deficiencia_parentesco || "",
      falecimento_recente: data?.falecimento_recente || "",
      falecimento_causa: data?.falecimento_causa || "",
      falecimento_parentesco: data?.falecimento_parentesco || "",
      expectativa_realizacoes: data?.expectativa_realizacoes || "",
      postura_desafios: data?.postura_desafios || "",
      atencao_autonomia: data?.atencao_autonomia || "",
      relacionamento_irmaos: data?.relacionamento_irmaos || "",
      renda_familiar: data?.renda_familiar || "",
      acesso_livros: data?.acesso_livros || "",
      acesso_internet: data?.acesso_internet || "",
      acesso_televisao: data?.acesso_televisao || "",
      acesso_outras_fontes: data?.acesso_outras_fontes || "",
      acesso_outras_qual: data?.acesso_outras_qual || "",
      saneamento_basico: data?.saneamento_basico || "",
      possui_banheiro: data?.possui_banheiro || "",
      computadores: data?.computadores || "",
      celulares: data?.celulares || "",
      alteracao_desenvolvimento: data?.alteracao_desenvolvimento || "",
      alteracao_idade: data?.alteracao_idade || "",
      alteracao_qual: data?.alteracao_qual || "",
      passou_acompanhamento: data?.passou_acompanhamento || "",
      cuidados_higiene: data?.cuidados_higiene || "",
      cuidados_alimentacao: data?.cuidados_alimentacao || "",
      cuidados_saude: data?.cuidados_saude || "",
      cuidados_estudos: data?.cuidados_estudos || "",
      cuidados_locomocao: data?.cuidados_locomocao || "",
      diagnostico_deficiencia: data?.diagnostico_deficiencia || "",
      tipos_deficiencia: data?.tipos_deficiencia || [],
      tipos_deficiencia_outros: data?.tipos_deficiencia_outros || "",
      profissionais_diagnostico: data?.profissionais_diagnostico || [],
      profissionais_diagnostico_outro: data?.profissionais_diagnostico_outro || "",
      hipotese_diagnostica: data?.hipotese_diagnostica || "",
      hipotese_qual: data?.hipotese_qual || "",
      usa_medicamento: data?.usa_medicamento || "",
      medicamentos_quais: data?.medicamentos_quais || "",
      efeitos_conduta: data?.efeitos_conduta || "",
      efeitos_concentracao: data?.efeitos_concentracao || "",
      cuidados_instituicao: data?.cuidados_instituicao || "",
      cuidados_quais: data?.cuidados_quais || "",
      alergias: data?.alergias || "",
      alergias_quais: data?.alergias_quais || "",
      acompanhamento_terapeutico: data?.acompanhamento_terapeutico || "",
      acompanhamento_quais: data?.acompanhamento_quais || "",
      profissional_nome: data?.profissional_nome || "",
      profissional_especificidade: data?.profissional_especificidade || "",
      profissional_local: data?.profissional_local || "",
      acompanhamento_inicio: data?.acompanhamento_inicio || "",
      acompanhamento_termino: data?.acompanhamento_termino || "",
      profissional_contato: data?.profissional_contato || "",
      expectativa_desenvolvimento: data?.expectativa_desenvolvimento || "",
      nivel_participacao: data?.nivel_participacao || "",
      envolvimento_projetos: data?.envolvimento_projetos || "",
      participa_reuniao: data?.participa_reuniao || "",
      participa_comemoracoes: data?.participa_comemoracoes || "",
      visita_escola: data?.visita_escola || "",
      consciencia_direitos: data?.consciencia_direitos || "",
      exige_garantia: data?.exige_garantia || "",
      interesse_artistico: data?.interesse_artistico || "",
      interesse_qual: data?.interesse_qual || "",
      sair_sozinho: data?.sair_sozinho || "",
      atividade_fisica: data?.atividade_fisica || "",
      atividade_qual: data?.atividade_qual || "",
      maior_desejo: data?.maior_desejo || "",
      objetivos_educacionais: data?.objetivos_educacionais || "",
      dificuldades_facilidades: data?.dificuldades_facilidades || "",
      recursos_apoio: data?.recursos_apoio || "",
      sugestao_auxiliar: data?.sugestao_auxiliar || "",
    }
  });

  useEffect(() => {
    const subscription = form.watch((value) => {
      onSave(value);
    });
    return () => subscription.unsubscribe();
  }, [form, onSave]);

  const membrosConvivencia = form.watch("membros_convivencia");
  const identificacaoFamiliar = form.watch("identificacao_familiar");
  const relacaoNegativa = form.watch("relacao_negativa");
  const possuiIrmaos = form.watch("possui_irmaos");
  const acompanhamentoPsicologico = form.watch("acompanhamento_psicologico");
  const familiaDeficiencia = form.watch("familia_deficiencia");
  const falecimentoRecente = form.watch("falecimento_recente");
  const acessoOutrasFontes = form.watch("acesso_outras_fontes");
  const alteracaoDesenvolvimento = form.watch("alteracao_desenvolvimento");
  const diagnosticoDeficiencia = form.watch("diagnostico_deficiencia");
  const tiposDeficienciaSelecionados = form.watch("tipos_deficiencia");
  const profissionaisSelecionados = form.watch("profissionais_diagnostico");
  const hipoteseDiagnostica = form.watch("hipotese_diagnostica");
  const usaMedicamento = form.watch("usa_medicamento");
  const cuidadosInstituicao = form.watch("cuidados_instituicao");
  const alergias = form.watch("alergias");
  const acompanhamentoTerapeutico = form.watch("acompanhamento_terapeutico");
  const interesseArtistico = form.watch("interesse_artistico");
  const atividadeFisica = form.watch("atividade_fisica");

  return (
    <Form {...form}>
      <form className="space-y-6">
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            Preencha as informações sobre a família e o desenvolvimento do estudante com deficiência.
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="tab1" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="tab1">Perfil Sociocultural</TabsTrigger>
            <TabsTrigger value="tab2">Desenvolvimento</TabsTrigger>
            <TabsTrigger value="tab3">Escolarização</TabsTrigger>
          </TabsList>

          <TabsContent value="tab1" className="space-y-6 mt-4">
            <FormField
              control={form.control}
              name="responsavel1_nome"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome do Responsável 1</FormLabel>
                  <FormControl>
                    <Input placeholder="Nome do responsável" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="responsavel1_escolaridade"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Escolaridade do Responsável 1</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} defaultValue="">
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a escolaridade" />
                    </SelectTrigger>
                    <SelectContent>
                      {escolaridadeOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="responsavel1_ocupacao"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ocupação do Responsável 1</FormLabel>
                  <FormControl>
                    <Input placeholder="Ocupação" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="responsavel1_telefones"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Telefones do Responsável 1</FormLabel>
                  <FormControl>
                    <Input placeholder="Telefones" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="responsavel1_email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email do Responsável 1</FormLabel>
                  <FormControl>
                    <Input placeholder="Email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="membros_convivencia"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Membros da Convivência</FormLabel>
                  <FormControl>
                    <div className="flex flex-wrap gap-2">
                      {membrosConvivenciaOptions.map((option) => (
                        <Checkbox
                          key={option.id}
                          checked={field.value?.includes(option.id)}
                          onCheckedChange={(checked) => {
                            const newValue = checked
                              ? [...(field.value || []), option.id]
                              : (field.value || []).filter((v: string) => v !== option.id);
                            field.onChange(newValue);
                          }}
                          id={`membros_convivencia_${option.id}`}
                        >
                          {option.label}
                        </Checkbox>
                      ))}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {membrosConvivencia?.includes("outros") && (
              <FormField
                control={form.control}
                name="membros_convivencia_outros"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Outros membros da convivência</FormLabel>
                    <FormControl>
                      <Input placeholder="Descreva outros membros" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="identificacao_familiar"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>O estudante se identifica com algum familiar?</FormLabel>
                  <FormControl>
                    <RadioGroup onValueChange={field.onChange} value={field.value}>
                      <div className="flex gap-4">
                        <RadioGroupItem value="sim" id="identificacao_familiar_sim" />
                        <label htmlFor="identificacao_familiar_sim">Sim</label>
                        <RadioGroupItem value="nao" id="identificacao_familiar_nao" />
                        <label htmlFor="identificacao_familiar_nao">Não</label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {identificacaoFamiliar === "sim" && (
              <FormField
                control={form.control}
                name="identificacao_quem"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Com quem o estudante se identifica?</FormLabel>
                    <FormControl>
                      <Input placeholder="Nome ou relação" {...field} />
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
                  <FormLabel>O estudante tem relação negativa com alguém?</FormLabel>
                  <FormControl>
                    <RadioGroup onValueChange={field.onChange} value={field.value}>
                      <div className="flex gap-4">
                        <RadioGroupItem value="sim" id="relacao_negativa_sim" />
                        <label htmlFor="relacao_negativa_sim">Sim</label>
                        <RadioGroupItem value="nao" id="relacao_negativa_nao" />
                        <label htmlFor="relacao_negativa_nao">Não</label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {relacaoNegativa === "sim" && (
              <FormField
                control={form.control}
                name="relacao_negativa_quem"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Com quem o estudante não se dá bem?</FormLabel>
                    <FormControl>
                      <Input placeholder="Nome ou relação" {...field} />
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
                  <FormLabel>O estudante possui irmãos?</FormLabel>
                  <FormControl>
                    <RadioGroup onValueChange={field.onChange} value={field.value}>
                      <div className="flex gap-4">
                        <RadioGroupItem value="sim" id="possui_irmaos_sim" />
                        <label htmlFor="possui_irmaos_sim">Sim</label>
                        <RadioGroupItem value="nao" id="possui_irmaos_nao" />
                        <label htmlFor="possui_irmaos_nao">Não</label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {possuiIrmaos === "sim" && (
              <FormField
                control={form.control}
                name="quantidade_irmaos"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantidade de irmãos</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="Quantidade" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </TabsContent>

          <TabsContent value="tab2" className="space-y-6 mt-4">
            <FormField
              control={form.control}
              name="acompanhamento_psicologico"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>O estudante faz acompanhamento psicológico?</FormLabel>
                  <FormControl>
                    <RadioGroup onValueChange={field.onChange} value={field.value}>
                      <div className="flex gap-4">
                        <RadioGroupItem value="sim" id="acompanhamento_psicologico_sim" />
                        <label htmlFor="acompanhamento_psicologico_sim">Sim</label>
                        <RadioGroupItem value="nao" id="acompanhamento_psicologico_nao" />
                        <label htmlFor="acompanhamento_psicologico_nao">Não</label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {acompanhamentoPsicologico === "sim" && (
              <FormField
                control={form.control}
                name="acompanhamento_grau_parentesco"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Grau de parentesco de quem faz acompanhamento</FormLabel>
                    <FormControl>
                      <Input placeholder="Grau de parentesco" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="familia_deficiencia"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Há histórico de deficiência na família?</FormLabel>
                  <FormControl>
                    <RadioGroup onValueChange={field.onChange} value={field.value}>
                      <div className="flex gap-4">
                        <RadioGroupItem value="sim" id="familia_deficiencia_sim" />
                        <label htmlFor="familia_deficiencia_sim">Sim</label>
                        <RadioGroupItem value="nao" id="familia_deficiencia_nao" />
                        <label htmlFor="familia_deficiencia_nao">Não</label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {familiaDeficiencia === "sim" && (
              <>
                <FormField
                  control={form.control}
                  name="familia_deficiencia_qual"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Qual deficiência?</FormLabel>
                      <FormControl>
                        <Input placeholder="Descrição da deficiência" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="familia_deficiencia_parentesco"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Parentesco</FormLabel>
                      <FormControl>
                        <Input placeholder="Parentesco" {...field} />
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
                      <div className="flex gap-4">
                        <RadioGroupItem value="sim" id="falecimento_recente_sim" />
                        <label htmlFor="falecimento_recente_sim">Sim</label>
                        <RadioGroupItem value="nao" id="falecimento_recente_nao" />
                        <label htmlFor="falecimento_recente_nao">Não</label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {falecimentoRecente === "sim" && (
              <>
                <FormField
                  control={form.control}
                  name="falecimento_causa"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Causa do falecimento</FormLabel>
                      <FormControl>
                        <Input placeholder="Causa" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="falecimento_parentesco"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Parentesco</FormLabel>
                      <FormControl>
                        <Input placeholder="Parentesco" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}
          </TabsContent>

          <TabsContent value="tab3" className="space-y-6 mt-4">
            <FormField
              control={form.control}
              name="responsavel1_escolaridade"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Escolaridade do Responsável 1</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} defaultValue="">
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a escolaridade" />
                    </SelectTrigger>
                    <SelectContent>
                      {escolaridadeOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="renda_familiar"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Renda Familiar</FormLabel>
                  <FormControl>
                    <Input placeholder="Renda familiar" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="acesso_livros"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Acesso a livros</FormLabel>
                  <FormControl>
                    <Input placeholder="Acesso a livros" {...field} />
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
                  <FormLabel>Acesso à internet</FormLabel>
                  <FormControl>
                    <Input placeholder="Acesso à internet" {...field} />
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
                  <FormLabel>Acesso à televisão</FormLabel>
                  <FormControl>
                    <Input placeholder="Acesso à televisão" {...field} />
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
                  <FormLabel>Outras fontes de informação</FormLabel>
                  <FormControl>
                    <Select onValueChange={field.onChange} value={field.value} defaultValue="">
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="nunca">Nunca</SelectItem>
                        <SelectItem value="raramente">Raramente</SelectItem>
                        <SelectItem value="frequentemente">Frequentemente</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {acessoOutrasFontes && acessoOutrasFontes !== "nunca" && (
              <FormField
                control={form.control}
                name="acesso_outras_qual"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quais outras fontes?</FormLabel>
                    <FormControl>
                      <Input placeholder="Descreva outras fontes" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="saneamento_basico"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Saneamento básico</FormLabel>
                  <FormControl>
                    <Input placeholder="Saneamento básico" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="possui_banheiro"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Possui banheiro em casa?</FormLabel>
                  <FormControl>
                    <RadioGroup onValueChange={field.onChange} value={field.value}>
                      <div className="flex gap-4">
                        <RadioGroupItem value="sim" id="possui_banheiro_sim" />
                        <label htmlFor="possui_banheiro_sim">Sim</label>
                        <RadioGroupItem value="nao" id="possui_banheiro_nao" />
                        <label htmlFor="possui_banheiro_nao">Não</label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="computadores"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantidade de computadores</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="Quantidade" {...field} />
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
                    <Input type="number" placeholder="Quantidade" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </TabsContent>
        </Tabs>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            Os dados são salvos automaticamente enquanto você preenche o formulário.
          </AlertDescription>
        </Alert>
      </form>
    </Form>
  );
}
