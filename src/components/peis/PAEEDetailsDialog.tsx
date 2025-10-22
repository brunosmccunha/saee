import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Home, User, GraduationCap, Laptop, Palette, Smile, MessageSquare, FileText, Baby, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { usePEIs } from "@/hooks/usePEIs";
import { PEICard } from "./PEICard";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PAEEDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  paeeId: string;
}

export function PAEEDetailsDialog({ open, onOpenChange, paeeId }: PAEEDetailsDialogProps) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [paeeData, setPaeeData] = useState<any>(null);
  const [modules, setModules] = useState<any>({});
  const [showPEIForm, setShowPEIForm] = useState(false);
  const [creatingPEI, setCreatingPEI] = useState(false);
  const [courseSemesterId, setCourseSemesterId] = useState<string>('');
  const [availableSemesters, setAvailableSemesters] = useState<any[]>([]);
  const { peis, loading: peisLoading, fetchPEIs } = usePEIs(open ? paeeId : undefined);
  const { toast } = useToast();

  useEffect(() => {
    if (open && paeeId) {
      fetchData();
      fetchCourseSemesters();
    }
  }, [paeeId, open]);

  const fetchCourseSemesters = async () => {
    try {
      const { data, error } = await supabase
        .from('course_semesters')
        .select(`
          id,
          semester,
          course_year:course_years(
            id,
            year,
            course:courses(id, name)
          )
        `)
        .eq('active', true)
        .order('semester');
      
      if (!error) {
        setAvailableSemesters(data || []);
      }
    } catch (error) {
      console.error('Error fetching course semesters:', error);
    }
  };

  const handleCreatePEI = async () => {
    if (!courseSemesterId) {
      toast({
        title: "Erro",
        description: "Selecione um curso/semestre para criar o PEI",
        variant: "destructive"
      });
      return;
    }

    try {
      setCreatingPEI(true);
      
      const { data, error } = await supabase
        .from('peis')
        .insert({
          paee_id: paeeId,
          course_semester_id: courseSemesterId,
          status: 'Em elaboração'
        })
        .select()
        .single();
      
      if (error) throw error;
      
      toast({
        title: "Sucesso",
        description: "PEI criado com sucesso!"
      });
      
      setShowPEIForm(false);
      setCourseSemesterId('');
      fetchPEIs();
      
      // Navegar para módulos do PEI
      navigate(`/pei-modules/${data.id}`);
      onOpenChange(false);
    } catch (error: any) {
      console.error('Error creating PEI:', error);
      toast({
        title: "Erro",
        description: error.message || "Erro ao criar PEI",
        variant: "destructive"
      });
    } finally {
      setCreatingPEI(false);
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch PAEE data
      const { data: paee, error: paeeError } = await supabase
        .from("paees")
        .select(`
          *,
          student:users!paees_student_id_fkey(id, name, email, birth_date)
        `)
        .eq("id", paeeId)
        .single();

      if (paeeError) throw paeeError;
      setPaeeData(paee);

      // Fetch modules
      const { data: modulesData, error: modulesError } = await supabase
        .from("paee_modules")
        .select("*")
        .eq("paee_id", paeeId);

      if (modulesError) throw modulesError;

      const modulesMap = modulesData.reduce((acc: any, module: any) => {
        acc[module.module_number] = module;
        return acc;
      }, {});
      setModules(modulesMap);
    } catch (error) {
      console.error("Error fetching PAEE details:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Finalizado":
      case "Ativo":
        return "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20";
      case "Em elaboração":
        return "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20";
      default:
        return "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-500/20";
    }
  };

  const getSectionBadge = (data: any, fields: string[]) => {
    const filled = fields.filter(field => {
      const value = data?.[field];
      return value !== null && value !== undefined && value !== '' && value !== false;
    }).length;
    
    if (filled === 0) return null;
    if (filled === fields.length) {
      return <Badge className="ml-2 bg-green-500/10 text-green-700 border-green-500/20">{filled}/{fields.length}</Badge>;
    }
    return <Badge className="ml-2 bg-yellow-500/10 text-yellow-700 border-yellow-500/20">{filled}/{fields.length}</Badge>;
  };

  const formatDate = (date: string) => {
    if (!date) return "Não informado";
    return new Date(date).toLocaleDateString('pt-BR');
  };

  const formatArray = (arr: any) => {
    if (!arr) return "Não informado";
    if (typeof arr === 'string') return arr;
    if (Array.isArray(arr)) {
      if (arr.length === 0) return "Não informado";
      return arr.join(", ");
    }
    return String(arr);
  };

  const renderField = (label: string, value: any) => {
    if (value === null || value === undefined || value === '' || value === false) return null;
    
    return (
      <div className="space-y-1">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="text-sm">{typeof value === 'boolean' ? 'Sim' : value}</p>
      </div>
    );
  };

  const renderModule4 = (data: any) => {
    if (!data || Object.keys(data).length === 0) {
      return <p className="text-sm text-muted-foreground">Módulo não preenchido</p>;
    }

    return (
      <Accordion type="single" collapsible className="w-full">
        {/* Aba 1: Perfil Sociocultural */}
        <AccordionItem value="aba1">
          <AccordionTrigger>
            <div className="flex items-center">
              <Home className="h-4 w-4 mr-2" />
              Perfil Sociocultural da Família
              {getSectionBadge(data, ['responsavel1_nome', 'responsavel1_parentesco', 'responsavel1_reside_estudante'])}
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-6">
              {/* Dados do Responsável 1 */}
              <div>
                <h4 className="font-semibold mb-3 flex items-center">
                  <User className="h-4 w-4 mr-2" />
                  Dados do Responsável 1
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  {renderField("Nome", data.responsavel1_nome)}
                  {renderField("Parentesco", data.responsavel1_parentesco)}
                  {renderField("Reside com estudante", data.responsavel1_reside_estudante)}
                  {renderField("Gênero", data.responsavel1_genero === 'outro' ? data.responsavel1_genero_outro : data.responsavel1_genero)}
                  {renderField("Data de Nascimento", formatDate(data.responsavel1_data_nascimento))}
                  {renderField("Naturalidade", data.responsavel1_naturalidade)}
                  {renderField("Nacionalidade", data.responsavel1_nacionalidade)}
                  {renderField("Escolaridade", data.responsavel1_escolaridade)}
                  {renderField("Ocupação", data.responsavel1_ocupacao)}
                  {renderField("RG", data.responsavel1_rg)}
                  {renderField("CPF", data.responsavel1_cpf)}
                  {renderField("Telefone", data.responsavel1_telefone)}
                  {renderField("E-mail", data.responsavel1_email)}
                  {renderField("CEP", data.responsavel1_cep)}
                  {renderField("Logradouro", data.responsavel1_logradouro)}
                  {renderField("Bairro", data.responsavel1_bairro)}
                  {renderField("Cidade", data.responsavel1_cidade)}
                  {renderField("UF", data.responsavel1_uf)}
                </div>
              </div>

              {/* Convivência Familiar */}
              {(data.mora_com || data.quantidade_pessoas_casa || data.irmao_afinidade) && (
                <div>
                  <h4 className="font-semibold mb-3">Convivência Familiar</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Mora com", formatArray(data.mora_com))}
                    {renderField("Quantidade de pessoas em casa", data.quantidade_pessoas_casa)}
                    {renderField("Irmão de afinidade", data.irmao_afinidade)}
                    {data.irmao_afinidade === 'sim' && renderField("Gênero do irmão", data.irmao_afinidade_genero === 'outro' ? data.irmao_afinidade_genero_outro : data.irmao_afinidade_genero)}
                  </div>
                </div>
              )}

              {/* Histórico de Saúde Familiar */}
              {(data.historico_deficiencia_familia || data.historico_qual) && (
                <div>
                  <h4 className="font-semibold mb-3">Histórico de Saúde Familiar</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Histórico de deficiência na família", data.historico_deficiencia_familia)}
                    {renderField("Qual deficiência", data.historico_qual)}
                    {renderField("Parentesco", data.historico_parentesco)}
                  </div>
                </div>
              )}

              {/* Perfil Sociocultural */}
              {(data.renda_familiar || data.beneficios_sociais) && (
                <div>
                  <h4 className="font-semibold mb-3">Perfil Sociocultural</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Renda familiar", data.renda_familiar)}
                    {renderField("Benefícios sociais", formatArray(data.beneficios_sociais))}
                    {renderField("Religião", data.religiao)}
                    {renderField("Praticante", data.praticante)}
                    {renderField("Participação religiosa", data.participacao_religiosa)}
                  </div>
                </div>
              )}

              {/* Acesso à Informação */}
              {(data.acesso_internet || data.dispositivos) && (
                <div>
                  <h4 className="font-semibold mb-3">Acesso à Informação</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Acesso à internet", data.acesso_internet)}
                    {renderField("Dispositivos", formatArray(data.dispositivos))}
                  </div>
                </div>
              )}

              {/* Condições de Moradia */}
              {(data.tipo_moradia || data.num_comodos) && (
                <div>
                  <h4 className="font-semibold mb-3">Condições de Moradia</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Tipo de moradia", data.tipo_moradia)}
                    {renderField("Número de cômodos", data.num_comodos)}
                    {renderField("Estudante tem quarto", data.estudante_tem_quarto)}
                    {renderField("Saneamento básico", data.saneamento_basico)}
                    {renderField("Energia elétrica", data.energia_eletrica)}
                    {renderField("Coleta de lixo", data.coleta_lixo)}
                    {renderField("Água encanada", data.agua_encanada)}
                    {renderField("Zona", data.zona)}
                  </div>
                </div>
              )}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Aba 2: Desenvolvimento do Estudante */}
        <AccordionItem value="aba2">
          <AccordionTrigger>
            <div className="flex items-center">
              <Baby className="h-4 w-4 mr-2" />
              Desenvolvimento do Estudante
              {getSectionBadge(data, ['gestacao_planejada', 'tipo_parto', 'teve_complicacoes'])}
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-6">
              {/* Primeiros Anos */}
              {(data.gestacao_planejada || data.tipo_parto) && (
                <div>
                  <h4 className="font-semibold mb-3">Primeiros Anos</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Gestação planejada", data.gestacao_planejada)}
                    {renderField("Tipo de parto", data.tipo_parto)}
                    {renderField("Teve complicações", data.teve_complicacoes)}
                    {renderField("Quais complicações", data.complicacoes_quais)}
                    {renderField("Amamentação", data.amamentacao)}
                    {renderField("Tempo de amamentação", data.tempo_amamentacao)}
                    {renderField("Desenvolvimento motor", data.desenvolvimento_motor)}
                    {renderField("Observações desenvolvimento", data.desenvolvimento_observacoes)}
                  </div>
                </div>
              )}

              {/* Responsável pelos Cuidados */}
              {(data.responsavel_cuidados || data.auxilio_cuidados) && (
                <div>
                  <h4 className="font-semibold mb-3">Responsável pelos Cuidados</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Responsável pelos cuidados", data.responsavel_cuidados)}
                    {renderField("Auxílio nos cuidados", data.auxilio_cuidados)}
                    {renderField("Quem auxilia", data.auxilio_quem)}
                    {renderField("Criança fica sozinha", data.crianca_sozinha)}
                    {renderField("Tempo sozinha", data.tempo_sozinha)}
                  </div>
                </div>
              )}

              {/* Condições de Saúde */}
              {(data.condicoes_saude || data.tipo_deficiencia_tea) && (
                <div>
                  <h4 className="font-semibold mb-3">Condições de Saúde Geral</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Condições de saúde", formatArray(data.condicoes_saude))}
                    {renderField("Tipo de deficiência/TEA", data.tipo_deficiencia_tea)}
                    {renderField("Diagnóstico de deficiência/TEA", data.diagnostico_deficiencia_tea)}
                    {renderField("Outra hipótese diagnóstica", data.outra_hipotese_diagnostica)}
                    {renderField("Qual outra hipótese", data.outra_hipotese_qual)}
                    {renderField("Outras condições", data.outras_condicoes)}
                  </div>
                </div>
              )}

              {/* Medicação */}
              {(data.faz_uso_medicacao) && (
                <div>
                  <h4 className="font-semibold mb-3">Medicação</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Faz uso de medicação", data.faz_uso_medicacao)}
                    {renderField("Quais medicações", data.medicacoes_quais)}
                  </div>
                </div>
              )}

              {/* Acompanhamento Terapêutico */}
              {(data.acompanhamento_terapeutico) && (
                <div>
                  <h4 className="font-semibold mb-3">Acompanhamento Terapêutico</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Acompanhamento terapêutico", data.acompanhamento_terapeutico)}
                    {renderField("Tipos de terapia", formatArray(data.tipos_terapia))}
                    {renderField("Local do acompanhamento", data.local_acompanhamento)}
                  </div>
                </div>
              )}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Aba 3: Considerações sobre Escolarização */}
        <AccordionItem value="aba3">
          <AccordionTrigger>
            <div className="flex items-center">
              <GraduationCap className="h-4 w-4 mr-2" />
              Considerações sobre Escolarização
              {getSectionBadge(data, ['expectativas_familia', 'participacao_vida_escolar'])}
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-6">
              {/* Expectativas */}
              {(data.expectativas_familia || data.participacao_vida_escolar) && (
                <div>
                  <h4 className="font-semibold mb-3">Expectativas e Participação</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Expectativas da família", data.expectativas_familia)}
                    {renderField("Participação na vida escolar", data.participacao_vida_escolar)}
                    {renderField("Conhece direitos PcD", data.conhece_direitos_pcd)}
                    {renderField("Conhece PAEE/PEI", data.conhece_paee_pei)}
                  </div>
                </div>
              )}

              {/* Interesses */}
              {(data.interesses_estudante || data.habilidades_estudante) && (
                <div>
                  <h4 className="font-semibold mb-3">Interesses e Habilidades</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Interesses do estudante", data.interesses_estudante)}
                    {renderField("Habilidades do estudante", data.habilidades_estudante)}
                    {renderField("Dificuldades do estudante", data.dificuldades_estudante)}
                  </div>
                </div>
              )}

              {/* Desejos */}
              {(data.desejos_familia || data.objetivos_familia) && (
                <div>
                  <h4 className="font-semibold mb-3">Desejos e Objetivos</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Desejos da família", data.desejos_familia)}
                    {renderField("Objetivos da família", data.objetivos_familia)}
                  </div>
                </div>
              )}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    );
  };

  const renderModule5 = (data: any) => {
    if (!data || Object.keys(data).length === 0) {
      return <p className="text-sm text-muted-foreground">Módulo não preenchido</p>;
    }

    return (
      <Accordion type="single" collapsible className="w-full">
        {/* Creche e Pré-escola */}
        {(data.frequentou_creche || data.frequentou_pre_escola) && (
          <AccordionItem value="creche">
            <AccordionTrigger>
              <div className="flex items-center">
                <Baby className="h-4 w-4 mr-2" />
                Creche e Pré-escola
                {getSectionBadge(data, ['frequentou_creche', 'frequentou_pre_escola'])}
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Frequentou creche", data.frequentou_creche)}
                {renderField("Idade início creche", data.idade_inicio_creche)}
                {renderField("Frequentou pré-escola", data.frequentou_pre_escola)}
                {renderField("Idade início pré-escola", data.idade_inicio_pre_escola)}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Alfabetização */}
        {(data.alfabetizado) && (
          <AccordionItem value="alfabetizacao">
            <AccordionTrigger>
              <div className="flex items-center">
                <FileText className="h-4 w-4 mr-2" />
                Alfabetização
                {getSectionBadge(data, ['alfabetizado', 'idade_alfabetizacao'])}
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Alfabetizado", data.alfabetizado)}
                {renderField("Idade de alfabetização", data.idade_alfabetizacao)}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Trajetória Escolar */}
        {(data.estudou_escola_especial || data.primeira_matricula) && (
          <AccordionItem value="trajetoria">
            <AccordionTrigger>
              <div className="flex items-center">
                <GraduationCap className="h-4 w-4 mr-2" />
                Trajetória Escolar
                {getSectionBadge(data, ['estudou_escola_especial', 'primeira_matricula', 'numero_escolas'])}
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Estudou em escola especial", data.estudou_escola_especial)}
                {renderField("Primeira matrícula", data.primeira_matricula)}
                {renderField("Número de escolas", data.numero_escolas)}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Última Escola */}
        {(data.nome_ultima_escola) && (
          <AccordionItem value="ultima-escola">
            <AccordionTrigger>
              <div className="flex items-center">
                <GraduationCap className="h-4 w-4 mr-2" />
                Última Escola
                {getSectionBadge(data, ['nome_ultima_escola', 'tipo_ultima_escola', 'cidade_ultima_escola'])}
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Nome da última escola", data.nome_ultima_escola)}
                {renderField("Tipo", data.tipo_ultima_escola)}
                {renderField("Cidade", data.cidade_ultima_escola)}
                {renderField("UF", data.uf_ultima_escola)}
                {renderField("Nível de ensino", data.nivel_ensino_ultima_escola)}
                {renderField("Turno", data.turno_ultima_escola)}
                {renderField("Ano/Série", data.ano_serie_ultima_escola)}
                {renderField("Ano de ingresso", data.ano_ingresso_ultima_escola)}
                {renderField("Motivo da saída", data.motivo_saida_ultima_escola)}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* SRM */}
        {(data.frequentou_srm) && (
          <AccordionItem value="srm">
            <AccordionTrigger>
              <div className="flex items-center">
                <Laptop className="h-4 w-4 mr-2" />
                SRM - Sala de Recursos Multifuncionais
                {getSectionBadge(data, ['frequentou_srm', 'frequencia_srm', 'recursos_utilizados_srm'])}
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Frequentou SRM", data.frequentou_srm)}
                {renderField("Frequência", data.frequencia_srm)}
                {renderField("Recursos utilizados", data.recursos_utilizados_srm)}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Acompanhamento em Casa */}
        {(data.fazia_licao_casa) && (
          <AccordionItem value="casa">
            <AccordionTrigger>
              <div className="flex items-center">
                <Home className="h-4 w-4 mr-2" />
                Acompanhamento em Casa
                {getSectionBadge(data, ['fazia_licao_casa', 'quem_ajudava_licao'])}
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Fazia lição de casa", data.fazia_licao_casa)}
                {renderField("Quem ajudava", data.quem_ajudava_licao)}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Reprovação */}
        {(data.reprovou) && (
          <AccordionItem value="reprovacao">
            <AccordionTrigger>
              <div className="flex items-center">
                <FileText className="h-4 w-4 mr-2" />
                Reprovação
                {getSectionBadge(data, ['reprovou', 'quantas_vezes_reprovou', 'motivo_reprovacao'])}
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Reprovou", data.reprovou)}
                {renderField("Quantas vezes", data.quantas_vezes_reprovou)}
                {renderField("Motivo", data.motivo_reprovacao)}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* AEE */}
        {(data.recebeu_aee) && (
          <AccordionItem value="aee">
            <AccordionTrigger>
              <div className="flex items-center">
                <GraduationCap className="h-4 w-4 mr-2" />
                AEE - Atendimento Educacional Especializado
                {getSectionBadge(data, ['recebeu_aee', 'tipo_aee', 'frequencia_aee'])}
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Recebeu AEE", data.recebeu_aee)}
                {renderField("Tipo de AEE", data.tipo_aee)}
                {renderField("Frequência", data.frequencia_aee)}
                {renderField("Benefícios percebidos", data.beneficios_aee)}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}
      </Accordion>
    );
  };

  const renderModule6 = (data: any) => {
    if (!data || Object.keys(data).length === 0) {
      return <p className="text-sm text-muted-foreground">Módulo não preenchido</p>;
    }

    return (
      <Accordion type="single" collapsible className="w-full">
        {/* Desenvolvimento e Avanços */}
        {(data.registrou_desenvolvimento || data.dificuldades_facilidades_professores) && (
          <AccordionItem value="desenvolvimento">
            <AccordionTrigger>
              <div className="flex items-center">
                <Baby className="h-4 w-4 mr-2" />
                Desenvolvimento e Avanços
                {getSectionBadge(data, ['registrou_desenvolvimento', 'dificuldades_facilidades_professores'])}
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                {renderField("Registrou desenvolvimento", data.registrou_desenvolvimento)}
                {renderField("Dificuldades e facilidades observadas pelos professores", data.dificuldades_facilidades_professores)}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Tecnologia Assistiva */}
        {(data.escola_dispunha_ta || data.teve_apoio_ta) && (
          <AccordionItem value="tecnologia">
            <AccordionTrigger>
              <div className="flex items-center">
                <Laptop className="h-4 w-4 mr-2" />
                Tecnologia Assistiva
                {getSectionBadge(data, ['escola_dispunha_ta', 'teve_apoio_ta', 'recurso_nao_adaptado'])}
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Escola dispunha de TA", data.escola_dispunha_ta)}
                {renderField("Teve apoio de TA", data.teve_apoio_ta)}
                {renderField("Recurso não adaptado", data.recurso_nao_adaptado)}
                {renderField("Qual recurso não adaptado", data.recurso_nao_adaptado_qual)}
                {renderField("Tecnologias assistivas relevantes", data.ta_relevantes)}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Atividades em Sala */}
        {(data.mesmas_atividades || data.atividades_adaptadas) && (
          <AccordionItem value="atividades">
            <AccordionTrigger>
              <div className="flex items-center">
                <Palette className="h-4 w-4 mr-2" />
                Atividades em Sala
                {getSectionBadge(data, ['mesmas_atividades', 'atividades_adaptadas'])}
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Mesmas atividades que colegas", data.mesmas_atividades)}
                {renderField("Motivo diferente", data.motivo_diferente)}
                {renderField("Onde realizava", data.onde_realizava)}
                {renderField("Atividades adaptadas", data.atividades_adaptadas)}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Comportamento */}
        {(data.demonstrava_interesse || data.bom_relacionamento) && (
          <AccordionItem value="comportamento">
            <AccordionTrigger>
              <div className="flex items-center">
                <Smile className="h-4 w-4 mr-2" />
                Comportamento
                {getSectionBadge(data, ['demonstrava_interesse', 'bom_relacionamento', 'participava_eventos'])}
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Demonstrava interesse", data.demonstrava_interesse)}
                {renderField("Bom relacionamento com colegas", data.bom_relacionamento)}
                {renderField("Participava de eventos", data.participava_eventos)}
                {renderField("Compartilhava espaços", data.compartilhava_espacos)}
                {renderField("Interesses e comportamento", data.interesses_comportamento)}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Comunicação */}
        {(data.forma_comunicacao || data.linguagem_receptiva) && (
          <AccordionItem value="comunicacao">
            <AccordionTrigger>
              <div className="flex items-center">
                <MessageSquare className="h-4 w-4 mr-2" />
                Comunicação
                {getSectionBadge(data, ['forma_comunicacao', 'linguagem_receptiva', 'linguagem_expressiva'])}
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Forma de comunicação", formatArray(data.forma_comunicacao))}
                {renderField("Linguagem receptiva", data.linguagem_receptiva)}
                {renderField("Linguagem expressiva", data.linguagem_expressiva)}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Avaliações */}
        {(data.precisava_prova_adaptada || data.adaptacoes_feitas) && (
          <AccordionItem value="avaliacoes">
            <AccordionTrigger>
              <div className="flex items-center">
                <FileText className="h-4 w-4 mr-2" />
                Avaliações
                {getSectionBadge(data, ['precisava_prova_adaptada', 'adaptacoes_feitas'])}
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Precisava prova adaptada", data.precisava_prova_adaptada)}
                {renderField("Adaptações feitas", data.adaptacoes_feitas)}
                {renderField("Quais adaptações", data.adaptacoes_feitas_quais)}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Relatórios e Família */}
        {(data.ha_relatorios_anteriores || data.envolvimento_familia) && (
          <AccordionItem value="relatorios">
            <AccordionTrigger>
              <div className="flex items-center">
                <FileText className="h-4 w-4 mr-2" />
                Relatórios e Família
                {getSectionBadge(data, ['ha_relatorios_anteriores', 'envolvimento_familia', 'informacao_relevante'])}
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Há relatórios anteriores", data.ha_relatorios_anteriores)}
                {renderField("Envolvimento da família", data.envolvimento_familia)}
                {renderField("Informação relevante", data.informacao_relevante)}
                {renderField("Qual informação", data.informacao_relevante_qual)}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}
      </Accordion>
    );
  };

  const renderModuleContent = (moduleNumber: number, data: any) => {
    if (!data || Object.keys(data).length === 0) {
      return <p className="text-sm text-muted-foreground">Módulo não preenchido</p>;
    }

    switch (moduleNumber) {
      case 1:
        return (
          <div className="grid grid-cols-2 gap-4">
            {renderField("Instituição Atual", data.instituicao_atual)}
            {renderField("Matrícula", data.matricula)}
            {renderField("Data de Matrícula", formatDate(data.data_matricula))}
            {renderField("Turma Atual", data.turma_atual)}
            {renderField("Turno", formatArray(data.turno))}
            {renderField("Série/Ano Atual", data.serie_ano_atual)}
            {renderField("Modalidade de Ensino", data.modalidade_ensino)}
            {renderField("Data de Ingresso", formatDate(data.data_ingresso))}
            {renderField("Curso", data.curso)}
            {renderField("Situação", data.situacao)}
            {renderField("Observações", data.observacoes)}
          </div>
        );
      case 2:
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {renderField("Autorização para avaliação", data.autoriza_avaliacao === 'sim' ? 'Sim' : data.autoriza_avaliacao === 'nao' ? 'Não' : data.autoriza_avaliacao)}
              {data.autoriza_avaliacao === 'sim' && (
                <>
                  {renderField("Nome do autorizador", data.nome_autorizador)}
                  {renderField("CPF do autorizador", data.cpf_autorizador)}
                  {renderField("Grau de parentesco", data.grau_parentesco)}
                  {renderField("Telefone", data.telefone_autorizador)}
                  {renderField("E-mail", data.email_autorizador)}
                  {renderField("Data da autorização", formatDate(data.data_autorizacao))}
                  {renderField("Assinatura", data.assinatura)}
                  {renderField("Local", data.local_autorizacao)}
                </>
              )}
              {data.autoriza_avaliacao === 'nao' && (
                <>
                  {renderField("Motivo da não autorização", data.motivo_nao_autorizacao)}
                  {renderField("Observações", data.observacoes_nao_autorizacao)}
                </>
              )}
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            {/* Informações Básicas */}
            <div>
              <h4 className="font-semibold mb-3 flex items-center">
                <User className="h-4 w-4 mr-2" />
                Informações Básicas
              </h4>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Nome completo", data.nome_completo)}
                {renderField("Data de nascimento", formatDate(data.data_nascimento))}
                {renderField("Idade", data.idade)}
                {renderField("Gênero", data.genero === 'outro' ? data.genero_outro : data.genero)}
                {renderField("Nacionalidade", data.nacionalidade)}
                {renderField("Naturalidade", data.naturalidade)}
                {renderField("RG", data.rg)}
                {renderField("CPF", data.cpf)}
                {renderField("Certidão de Nascimento", data.certidao_nascimento)}
                {renderField("Telefone", data.telefone_contato)}
                {renderField("E-mail", data.email)}
                {renderField("Cor/Raça", data.cor_raca)}
              </div>
            </div>

            {/* Endereço */}
            {(data.cep || data.logradouro) && (
              <div>
                <h4 className="font-semibold mb-3 flex items-center">
                  <Home className="h-4 w-4 mr-2" />
                  Endereço
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  {renderField("CEP", data.cep)}
                  {renderField("Logradouro", data.logradouro)}
                  {renderField("Número", data.numero)}
                  {renderField("Complemento", data.complemento)}
                  {renderField("Bairro", data.bairro)}
                  {renderField("Cidade", data.cidade)}
                  {renderField("UF", data.uf)}
                </div>
              </div>
            )}
            
            {/* Autonomia nas AVDs */}
            {data.alimentar_se && (
              <div>
                <h4 className="font-semibold mb-3">Autonomia nas Atividades de Vida Diária (AVDs)</h4>
                <div className="grid grid-cols-3 gap-4">
                  {renderField("Alimentar-se", data.alimentar_se)}
                  {renderField("Vestir-se", data.vestir_se)}
                  {renderField("Tomar banho", data.tomar_banho)}
                  {renderField("Usar banheiro", data.usar_banheiro)}
                  {renderField("Cuidar da higiene", data.cuidar_higiene)}
                  {renderField("Locomover-se", data.locomover_se)}
                  {renderField("Escovar dentes", data.escovar_dentes)}
                  {renderField("Pentear cabelo", data.pentear_cabelo)}
                </div>
              </div>
            )}

            {/* Comunicação */}
            {(data.forma_comunicacao || data.compreende_comandos) && (
              <div>
                <h4 className="font-semibold mb-3 flex items-center">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Comunicação e Compreensão
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  {renderField("Forma de comunicação", formatArray(data.forma_comunicacao))}
                  {renderField("Compreende comandos", data.compreende_comandos)}
                  {renderField("Vocabulário", data.vocabulario)}
                  {renderField("Expressa desejos", data.expressa_desejos)}
                  {renderField("Como expressa desejos", data.como_expressa_desejos)}
                </div>
              </div>
            )}

            {/* Comportamento */}
            {(data.comportamento_casa || data.comportamento_escola) && (
              <div>
                <h4 className="font-semibold mb-3 flex items-center">
                  <Smile className="h-4 w-4 mr-2" />
                  Comportamento
                </h4>
                <div className="space-y-3">
                  {data.comportamento_casa && (
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">Em casa</p>
                      <p className="text-sm">{formatArray(data.comportamento_casa)}</p>
                    </div>
                  )}
                  {data.comportamento_escola && (
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">Na escola</p>
                      <p className="text-sm">{formatArray(data.comportamento_escola)}</p>
                    </div>
                  )}
                  {renderField("Temperamento", data.temperamento)}
                  {renderField("Reação a frustrações", data.reacao_frustracoes)}
                </div>
              </div>
            )}

            {/* Socialização */}
            {(data.socializa_colegas || data.socializa_adultos) && (
              <div>
                <h4 className="font-semibold mb-3">Socialização</h4>
                <div className="grid grid-cols-2 gap-4">
                  {renderField("Socializa com colegas", data.socializa_colegas)}
                  {renderField("Socializa com adultos", data.socializa_adultos)}
                  {renderField("Participa de atividades em grupo", data.participa_atividades_grupo)}
                  {renderField("Brinca sozinho", data.brinca_sozinho)}
                  {renderField("Brinca com outros", data.brinca_com_outros)}
                </div>
              </div>
            )}

            {/* Hábitos e Preferências */}
            {(data.preferencia_lazer || data.atividades_preferidas) && (
              <div>
                <h4 className="font-semibold mb-3 flex items-center">
                  <Palette className="h-4 w-4 mr-2" />
                  Hábitos e Preferências
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  {renderField("Preferências de lazer", formatArray(data.preferencia_lazer))}
                  {renderField("Atividades preferidas", data.atividades_preferidas)}
                  {renderField("Rotina diária", data.rotina_diaria)}
                  {renderField("Horas de sono", data.horas_sono)}
                  {renderField("Alimentação", data.alimentacao)}
                  {renderField("Restrições alimentares", data.restricoes_alimentares)}
                </div>
              </div>
            )}

            {/* Observações Adicionais */}
            {data.observacoes_adicionais && (
              <div>
                <h4 className="font-semibold mb-3">Observações Adicionais</h4>
                <p className="text-sm">{data.observacoes_adicionais}</p>
              </div>
            )}
          </div>
        );
      case 4:
        return renderModule4(data);
      case 5:
        return renderModule5(data);
      case 6:
        return renderModule6(data);
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-6xl max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!paeeData) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-6xl">
          <DialogHeader>
            <DialogTitle>PAEE não encontrado</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    );
  }

  const moduleTitles = {
    1: "Informações educacionais atuais",
    2: "Autorização para avaliação",
    3: "Dados pessoais do estudante",
    4: "Dados pessoais da família",
    5: "Escolarização prévia (família)",
    6: "Escolarização (instituição)"
  };

  const completedModules = Object.values(modules).filter((m: any) => m.completed).length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Detalhes do PAEE</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Header with Student Info */}
          <div className="bg-muted/50 p-6 rounded-lg space-y-4">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-lg mb-2">{paeeData.student.name}</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="text-muted-foreground">E-mail:</span> {paeeData.student.email}</p>
                  <p><span className="text-muted-foreground">Data de Nascimento:</span> {formatDate(paeeData.student.birth_date)}</p>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <p><span className="text-muted-foreground">Status:</span> {paeeData.status}</p>
                <p><span className="text-muted-foreground">Criado em:</span> {formatDate(paeeData.created_at)}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 pt-2 border-t">
              <Badge className={getStatusColor(paeeData.status)}>{paeeData.status}</Badge>
              <Badge variant="outline">{completedModules}/6 módulos completos</Badge>
              <span className="text-sm text-muted-foreground ml-auto">
                Criado em {formatDate(paeeData.created_at)}
              </span>
            </div>
          </div>

          {/* Modules */}
          <Accordion type="single" collapsible className="w-full">
            {[1, 2, 3, 4, 5, 6].map((moduleNum) => (
              <AccordionItem key={moduleNum} value={`module-${moduleNum}`}>
                <AccordionTrigger>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">Módulo {moduleNum}</span>
                    <span className="text-muted-foreground">- {moduleTitles[moduleNum as keyof typeof moduleTitles]}</span>
                    {modules[moduleNum]?.completed && (
                      <Badge className="ml-2 bg-green-500/10 text-green-700 border-green-500/20">Completo</Badge>
                    )}
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  {renderModuleContent(moduleNum, modules[moduleNum]?.module_data)}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          {/* PEIs */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-lg">PEIs do Estudante</h3>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => setShowPEIForm(!showPEIForm)}
              >
                <Plus className="h-4 w-4 mr-1" />
                Novo PEI
              </Button>
            </div>

            {/* Formulário inline para criar PEI */}
            {showPEIForm && (
              <div className="p-4 border rounded-lg bg-muted/30 space-y-4">
                <div className="space-y-2">
                  <Label>Selecione o Curso/Semestre *</Label>
                  <Select value={courseSemesterId} onValueChange={setCourseSemesterId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Escolha o curso e semestre" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableSemesters.map((sem) => (
                        <SelectItem key={sem.id} value={sem.id}>
                          {sem.course_year?.course?.name} - {sem.course_year?.year}º ano - {sem.semester}º semestre
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2">
                  <Button 
                    onClick={handleCreatePEI}
                    disabled={creatingPEI || !courseSemesterId}
                    size="sm"
                  >
                    {creatingPEI ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Criando...
                      </>
                    ) : (
                      'Criar PEI'
                    )}
                  </Button>
                  <Button 
                    onClick={() => {
                      setShowPEIForm(false);
                      setCourseSemesterId('');
                    }}
                    variant="outline"
                    size="sm"
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            )}
            
            {peisLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : peis.length > 0 ? (
              <div className="space-y-3">
                {peis.map((pei) => (
                  <PEICard 
                    key={pei.id} 
                    pei={pei}
                    onViewModules={(peiId) => {
                      onOpenChange(false);
                      navigate(`/pei-modules/${peiId}`);
                    }}
                  />
                ))}
              </div>
            ) : !showPEIForm ? (
              <div className="text-center py-8 border-2 border-dashed rounded-lg">
                <p className="text-sm text-muted-foreground mb-3">Nenhum PEI criado ainda</p>
                <Button 
                  size="sm"
                  onClick={() => setShowPEIForm(true)}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Criar Primeiro PEI
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
