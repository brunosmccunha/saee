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
import { Loader2, Home, User, GraduationCap, Laptop, Palette, Smile, MessageSquare, FileText, Baby, Plus, Trash2 } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useNavigate } from "react-router-dom";
import { usePEIs } from "@/hooks/usePEIs";
import { PEICard } from "./PEICard";
import { useToast } from "@/hooks/use-toast";
import { useRAIsByPEAs } from "@/hooks/useRAIsByPEAs";
import { useMemo } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUnifiedPermissions } from "@/hooks/useUnifiedPermissions";
import { useAuthorizationData } from "@/hooks/useAuthorizationData";

interface PAEEDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  paeeId: string;
  onPEIDeleted?: () => void;
}

export function PAEEDetailsDialog({ open, onOpenChange, paeeId, onPEIDeleted }: PAEEDetailsDialogProps) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [paeeData, setPaeeData] = useState<any>(null);
  const [modules, setModules] = useState<any>({});
  const [showPEIForm, setShowPEIForm] = useState(false);
  const [creatingPEI, setCreatingPEI] = useState(false);
  const [selectedBondId, setSelectedBondId] = useState<string>('');
  const [schoolSemester, setSchoolSemester] = useState<string>('');
  const [studentBonds, setStudentBonds] = useState<any[]>([]);
  const [deletingPEIId, setDeletingPEIId] = useState<string | null>(null);
  const { peis, loading: peisLoading, fetchPEIs, deletePEI } = usePEIs(open ? paeeId : undefined);
  const { toast } = useToast();
  const { hasPermission, permissions } = useUnifiedPermissions();
  const { data: authorizationData, loading: authLoading } = useAuthorizationData(paeeId);
  
  // DEBUG: Log de permissões
  console.log('[PAEEDetails] hasPermission add_pei:', hasPermission('add_pei'));
  console.log('[PAEEDetails] Todas permissões:', permissions);

  // Extrair PEA IDs dos PEIs carregados
  const peaIds = useMemo(() => {
    if (!peis || peis.length === 0) return [];
    
    const ids: string[] = [];
    peis.forEach((pei: any) => {
      if (pei.disciplines && Array.isArray(pei.disciplines)) {
        pei.disciplines.forEach((disc: any) => {
          if (disc.pea?.id) {
            ids.push(disc.pea.id);
          }
        });
      }
    });
    return ids;
  }, [peis]);

  // Buscar RAIs apenas dos PEAs específicos
  const { rais, loading: raisLoading } = useRAIsByPEAs(peaIds);

  useEffect(() => {
    if (open && paeeId) {
      console.log('[PAEEDetails] Dialog aberto, recarregando dados...');
      fetchData();
    } else {
      // Limpar dados ao fechar
      setModules({});
      setPaeeData(null);
    }
  }, [paeeId, open]);

  const fetchStudentBonds = async (studentId: string) => {
    try {
      console.log('🔗 [DEBUG] fetchStudentBonds - Student ID:', studentId);
      
      const { data, error } = await supabase
        .from('user_bonds')
        .select(`
          *,
          course:courses(id, name, turnos)
        `)
        .eq('user_id', studentId)
        .eq('type', 'Estudante')
        .eq('active', true);
      
      console.log('🔗 [DEBUG] Bonds retornados do banco:', data);
      console.log('🔗 [DEBUG] Quantidade de bonds:', data?.length);
      
      if (!error && data) {
        setStudentBonds(data);
      }
    } catch (error) {
      console.error('Error fetching student bonds:', error);
    }
  };


  const handleCreatePEI = async () => {
    console.log('🔍 [DEBUG] ========== INICIANDO CRIAÇÃO DE PEI ==========');
    console.log('📋 [DEBUG] PAEE ID recebido:', paeeId);
    console.log('📋 [DEBUG] PAEE Data completo:', paeeData);
    console.log('📋 [DEBUG] Student ID do PAEE:', paeeData?.student_id);
    console.log('📋 [DEBUG] Selected Bond ID:', selectedBondId);
    console.log('📋 [DEBUG] School Semester:', schoolSemester);
    console.log('📋 [DEBUG] Todos os bonds disponíveis:', studentBonds);
    
    // FASE 3: Validar autorização antes de criar PEI
    if (paeeData?.authorization_status !== 'authorized') {
      toast({
        variant: "destructive",
        title: "PAEE não autorizado",
        description: "Não é possível criar PEI. O PAEE precisa ser autorizado pelo estudante/responsável primeiro."
      });
      return;
    }

    if (!selectedBondId) {
      toast({
        title: "Erro",
        description: "Selecione a matrícula do estudante",
        variant: "destructive"
      });
      return;
    }

    if (!schoolSemester) {
      toast({
        title: "Erro",
        description: "Informe o semestre letivo (ex: 2025.1)",
        variant: "destructive"
      });
      return;
    }

    try {
      setCreatingPEI(true);
      
      // 1. Buscar dados do vínculo selecionado
      console.log('🎓 [DEBUG] Buscando dados do bond ID:', selectedBondId);
      const { data: bondData, error: bondError } = await supabase
        .from('user_bonds')
        .select('id, course_id, turno')
        .eq('id', selectedBondId)
        .single();
      
      console.log('🎓 [DEBUG] Bond Data retornado do banco:', bondData);
      console.log('🎓 [DEBUG] Course ID do bond:', bondData?.course_id);
      console.log('🎓 [DEBUG] Turno do bond:', bondData?.turno);

      if (bondError || !bondData) {
        throw new Error('Vínculo não encontrado');
      }

      // 2. VALIDAR SE VÍNCULO TEM CURSO (essencial!)
      if (!bondData.course_id || !bondData.turno) {
        throw new Error(
          'Este vínculo não possui curso associado. Edite o vínculo do estudante para adicionar um curso antes de criar o PEI.'
        );
      }

      // 3. Buscar dados do usuário logado
      const { data: { user } } = await supabase.auth.getUser();
      console.log('👤 [DEBUG] User autenticado (auth.users):', user?.email);
      console.log('👤 [DEBUG] auth.uid():', user?.id);
      
      if (!user?.email) throw new Error('Usuário não autenticado');

      const { data: currentUserData, error: userError } = await supabase
        .from('users')
        .select('id')
        .eq('email', user.email)
        .single();

      console.log('👤 [DEBUG] User ID (public.users):', currentUserData?.id);
      
      if (userError || !currentUserData) {
        throw new Error('Dados do usuário não encontrados');
      }

      // A política RLS vai validar se o usuário tem permissão
      // (coordenador do curso, membro da CLAI ou administrador do grupo)
      // Não precisamos validar isso no frontend

      // 5. Criar PEI com course_id do vínculo
      const insertObject = {
        paee_id: paeeId,
        bond_id: selectedBondId,
        course_id: bondData.course_id, // ← Vem do vínculo
        turno: bondData.turno,
        school_semester: schoolSemester,
        school_year: parseInt(schoolSemester.split('.')[0]),
        coordinator_id: currentUserData.id, // ← Enviado explicitamente
        created_by: currentUserData.id, // ← Enviado explicitamente
        status: 'Em elaboração'
      };
      
      console.log('💾 [DEBUG] ========== OBJETO A SER INSERIDO ==========');
      console.log('💾 [DEBUG] Objeto completo:', insertObject);
      console.log('💾 [DEBUG] paee_id:', insertObject.paee_id);
      console.log('💾 [DEBUG] course_id:', insertObject.course_id);
      console.log('💾 [DEBUG] bond_id:', insertObject.bond_id);
      console.log('💾 [DEBUG] coordinator_id:', insertObject.coordinator_id);
      console.log('💾 [DEBUG] created_by:', insertObject.created_by);
      console.log('💾 [DEBUG] school_semester:', insertObject.school_semester);
      console.log('💾 [DEBUG] school_year:', insertObject.school_year);
      console.log('💾 [DEBUG] turno:', insertObject.turno);
      console.log('💾 [DEBUG] status:', insertObject.status);

      // VALIDAÇÃO CRÍTICA: Verificar se coordinator_id e created_by estão presentes
      if (!insertObject.coordinator_id) {
        console.error('❌ [ERRO CRÍTICO] coordinator_id está null/undefined!');
        console.error('❌ currentUserData:', currentUserData);
        throw new Error(`coordinator_id está ${insertObject.coordinator_id}. currentUserData.id: ${currentUserData?.id}`);
      }

      if (!insertObject.created_by) {
        console.error('❌ [ERRO CRÍTICO] created_by está null/undefined!');
        throw new Error(`created_by está ${insertObject.created_by}`);
      }
      
      const { data, error } = await supabase
        .from('peis')
        .insert(insertObject)
        .select()
        .single();

      if (error) {
        console.error('Erro ao criar PEI:', error);
        throw error;
      }

      // 5. Marcar vínculo como usado no histórico
      await supabase
        .from('user_bonds')
        .update({ used_in_history: true })
        .eq('id', selectedBondId);

      toast({
        title: "PEI criado com sucesso",
        description: `PEI para ${schoolSemester} foi criado.`
      });

      setShowPEIForm(false);
      setSelectedBondId('');
      setSchoolSemester('');
      fetchPEIs();

      // Navegar para módulos do PEI
      navigate(`/pei-modules/${data.id}`);
      onOpenChange(false);
    } catch (error: any) {
      console.error('Erro detalhado:', error);
      toast({
        variant: "destructive",
        title: "Erro ao criar PEI",
        description: error.message || "Ocorreu um erro inesperado"
      });
    } finally {
      setCreatingPEI(false);
    }
  };

  const handleEditPEI = (peiId: string) => {
    navigate(`/pei-modules/${peiId}`);
    onOpenChange(false);
  };

  const handleDeletePEI = async () => {
    if (!deletingPEIId) return;
    
    try {
      await deletePEI(deletingPEIId);
      setDeletingPEIId(null);
      onPEIDeleted?.();
    } catch (error) {
      // Error já tratado no hook
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);

      // Buscar dados do PAEE via função segura
      const { data: paeeRecords, error: paeeError } = await supabase
        .rpc('get_paee_details_secure', { p_paee_id: paeeId });
      
      const paeeRecord = paeeRecords?.[0];

      if (paeeError) {
        console.error("Error fetching PAEE details:", paeeError);
        toast({
          variant: "destructive",
          title: "Erro ao carregar PAEE",
          description: paeeError.message.includes('permissão') 
            ? "Você não tem permissão para visualizar este PAEE"
            : "Erro ao carregar dados do PAEE"
        });
        setLoading(false);
        return;
      }

      if (!paeeRecord) {
        console.error("No PAEE found with ID:", paeeId);
        toast({
          variant: "destructive",
          title: "PAEE não encontrado",
          description: "Não foi possível localizar o PAEE solicitado"
        });
        setLoading(false);
        return;
      }
      
      // Create enriched PAEE object com dados que já vêm da função
      const enrichedPaee: any = {
        id: paeeRecord.id,
        group_id: paeeRecord.group_id,
        student_id: paeeRecord.student_id,
        status: paeeRecord.status,
        created_at: paeeRecord.created_at,
        updated_at: paeeRecord.updated_at,
        created_by: paeeRecord.created_by,
        authorization_status: paeeRecord.authorization_status,
        student: {
          id: paeeRecord.student_id,
          name: paeeRecord.student_name,
          identifier: paeeRecord.student_identifier,
          email: paeeRecord.student_email,
          birth_date: paeeRecord.student_birth_date
        }
      };
      
      setPaeeData(enrichedPaee);
      console.log('[PAEEDetails] Student data:', enrichedPaee.student);
      console.log('[PAEEDetails] Identifier:', enrichedPaee.student?.identifier);

      // Fetch student bonds
      if (enrichedPaee?.student_id) {
        fetchStudentBonds(enrichedPaee.student_id);
      }

      // Fetch modules
      const { data: modulesData, error: modulesError } = await supabase
        .from("paee_modules")
        .select("*")
        .eq("paee_id", paeeId);

      if (modulesError) throw modulesError;

      console.log('[PAEEDetails] ========== ANTES DO REDUCE ==========');
      console.log('[PAEEDetails] modulesData raw:', modulesData);
      modulesData.forEach((m: any) => {
        console.log(`[PAEEDetails] Módulo ${m.module_number}:`, {
          completed: m.completed,
          hasData: !!m.module_data,
          dataType: typeof m.module_data,
          dataKeys: m.module_data ? Object.keys(m.module_data).length : 0,
          firstKeys: m.module_data ? Object.keys(m.module_data).slice(0, 5) : []
        });
      });
      console.log('[PAEEDetails] =======================================');
      
      // Supabase já retorna JSONB como objeto, não precisa parse
      const modulesMap = modulesData.reduce((acc: any, module: any) => {
        acc[module.module_number] = {
          ...module,
          module_data: module.module_data || {}
        };
        return acc;
      }, {});

      console.log('[PAEEDetails] ========== DEPOIS DO REDUCE ==========');
      console.log('[PAEEDetails] modulesMap:', modulesMap);
      Object.keys(modulesMap).forEach(key => {
        console.log(`[PAEEDetails] Módulo ${key}:`, {
          completed: modulesMap[key].completed,
          hasModuleData: !!modulesMap[key].module_data,
          moduleDataType: typeof modulesMap[key].module_data,
          moduleDataKeys: modulesMap[key].module_data ? Object.keys(modulesMap[key].module_data) : []
        });
      });
      console.log('[PAEEDetails] ==========================================');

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
      case "concluído":
      case "Concluído":
        return "bg-green-50 text-green-700 border-green-200 border hover:bg-green-50 hover:text-green-700";
      case "Em elaboração":
        return "bg-gray-50 text-gray-700 border-gray-200 border hover:bg-gray-50 hover:text-gray-700";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200 border hover:bg-gray-50 hover:text-gray-700";
    }
  };

  const getSectionBadge = (data: any, fields: string[]) => {
    const filled = fields.filter(field => {
      const value = data?.[field];
      return value !== null && value !== undefined && value !== '' && value !== false;
    }).length;
    
    if (filled === 0) return null;
    if (filled === fields.length) {
      return <Badge className="ml-2 bg-green-50 text-green-700 border-green-200 hover:bg-green-50 hover:text-green-700">{filled}/{fields.length}</Badge>;
    }
    return <Badge className="ml-2 bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-50 hover:text-yellow-700">{filled}/{fields.length}</Badge>;
  };

  const formatDate = (date: string) => {
    if (!date) return "Não informado";
    // Separa a data e cria objeto com valores locais para evitar mudança de fuso horário
    const [year, month, day] = date.split('T')[0].split('-');
    const localDate = new Date(Number(year), Number(month) - 1, Number(day));
    return localDate.toLocaleDateString('pt-BR');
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
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-6">
              {/* Responsáveis da Família */}
              {data.responsaveis && Array.isArray(data.responsaveis) && data.responsaveis.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-3 flex items-center">
                    <User className="h-4 w-4 mr-2" />
                    Responsáveis da Família
                  </h4>
                  {data.responsaveis.map((resp: any, idx: number) => (
                    <div key={idx} className="mb-4 p-4 border rounded-lg bg-muted/30">
                      <p className="font-medium mb-2">Responsável {idx + 1}</p>
                      <div className="grid grid-cols-2 gap-4">
                        {renderField("Nome", resp.nome)}
                        {renderField("Parentesco", resp.parentesco)}
                        {renderField("Reside com estudante", resp.reside_estudante)}
                        {renderField("Gênero", resp.genero === 'outro' ? resp.genero_outro : resp.genero)}
                        {renderField("Data de Nascimento", formatDate(resp.data_nascimento))}
                        {renderField("Naturalidade", resp.naturalidade)}
                        {renderField("Nacionalidade", resp.nacionalidade)}
                        {renderField("Escolaridade", resp.escolaridade)}
                        {renderField("Ocupação", resp.ocupacao)}
                        {renderField("RG", resp.rg)}
                        {renderField("CPF", resp.cpf)}
                        {renderField("Telefone", resp.telefone)}
                        {renderField("E-mail", resp.email)}
                        {renderField("CEP", resp.cep)}
                        {renderField("Logradouro", resp.logradouro)}
                        {renderField("Bairro", resp.bairro)}
                        {renderField("Cidade", resp.cidade)}
                        {renderField("UF", resp.uf)}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Convivência Familiar */}
              {(data.mora_com || data.quantidade_pessoas_casa || data.convivencia_pais) && (
                <div>
                  <h4 className="font-semibold mb-3">👨‍👩‍👧‍👦 Convivência Familiar</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Mora com", formatArray(data.mora_com))}
                    {renderField("Quantidade de pessoas em casa", data.quantidade_pessoas_casa)}
                    {renderField("Convivência com pais", data.convivencia_pais)}
                    {renderField("Possui irmãos", data.possui_irmaos)}
                    {renderField("Quantidade de irmãos", data.quantidade_irmaos)}
                    {renderField("Irmãos mais velhos", data.irmaos_mais_velhos)}
                    {renderField("Membros que convivem", formatArray(data.membros_convivem))}
                    {renderField("Relação negativa", data.relacao_negativa)}
                    {renderField("Identificação familiar", data.identificacao_familiar)}
                    {renderField("Falecimento recente", data.falecimento_recente)}
                    {renderField("Irmão de afinidade", data.irmao_afinidade)}
                    {renderField("Nome do irmão de afinidade", data.irmao_afinidade_nome)}
                    {renderField("Data nascimento irmão afinidade", formatDate(data.irmao_afinidade_data_nascimento))}
                    {data.irmao_afinidade === 'sim' && renderField("Gênero do irmão", data.irmao_afinidade_genero === 'outro' ? data.irmao_afinidade_genero_outro : data.irmao_afinidade_genero)}
                  </div>
                </div>
              )}

              {/* Histórico de Saúde Familiar */}
              {(data.historico_deficiencia_familia || data.historico_qual) && (
                <div>
                  <h4 className="font-semibold mb-3">🏥 Histórico de Saúde Familiar</h4>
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
                  <h4 className="font-semibold mb-3">💰 Perfil Sociocultural</h4>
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
                  <h4 className="font-semibold mb-3">💻 Acesso à Informação</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Acesso à internet", data.acesso_internet)}
                    {renderField("Dispositivos", formatArray(data.dispositivos))}
                    {renderField("Celulares", data.celulares)}
                    {renderField("Computadores", data.computadores)}
                  </div>
                </div>
              )}

              {/* Condições de Moradia */}
              {(data.tipo_moradia || data.num_comodos) && (
                <div>
                  <h4 className="font-semibold mb-3">🏠 Condições de Moradia</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Tipo de moradia", data.tipo_moradia)}
                    {renderField("Número de cômodos", data.num_comodos)}
                    {renderField("Banheiros", data.banheiro)}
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
              Desenvolvimento e Saúde do Estudante
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-6">
              {/* Primeiros Anos */}
              {(data.gestacao_planejada || data.tipo_parto) && (
                <div>
                  <h4 className="font-semibold mb-3">👶 Primeiros Anos</h4>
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
                  <h4 className="font-semibold mb-3">👨‍👩‍👧 Responsável pelos Cuidados</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Responsável pelos cuidados", data.responsavel_cuidados)}
                    {renderField("Auxílio nos cuidados", data.auxilio_cuidados)}
                    {renderField("Quem auxilia", data.auxilio_quem)}
                    {renderField("Criança fica sozinha", data.crianca_sozinha)}
                    {renderField("Tempo sozinha", data.tempo_sozinha)}
                  </div>
                </div>
              )}

              {/* Saúde e Desenvolvimento */}
              {(data.acompanhamento_desenvolvimento || data.acompanhamento_psicologico) && (
                <div>
                  <h4 className="font-semibold mb-3">🏥 Saúde e Desenvolvimento</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Acompanhamento desenvolvimento", data.acompanhamento_desenvolvimento)}
                    {renderField("Acompanhamento psicológico", data.acompanhamento_psicologico)}
                    {renderField("Alergias", data.alergias)}
                    {renderField("Alteração desenvolvimento", data.alteracao_desenvolvimento)}
                    {renderField("Diagnóstico deficiência/TEA", data.diagnostico_deficiencia_tea)}
                    {renderField("Tipo de deficiência", formatArray(data.tipo_deficiencia))}
                    {renderField("Outra hipótese diagnóstica", data.outra_hipotese_diagnostica)}
                    {renderField("Outras deficiências", data.outras_deficiencias)}
                    {renderField("Profissional que atestou", formatArray(data.profissional_atestou))}
                    {renderField("Usa medicamento", data.usa_medicamento)}
                  </div>
                </div>
              )}

              {/* Atividades Físicas e Lazer */}
              {(data.atividade_fisica || data.interesse_artistico) && (
                <div>
                  <h4 className="font-semibold mb-3">🏃 Atividades Físicas e Lazer</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Atividade física", data.atividade_fisica)}
                    {renderField("Qual atividade física", data.atividade_fisica_qual)}
                    {renderField("Interesse artístico", data.interesse_artistico)}
                  </div>
                </div>
              )}

              {/* Participação e Engajamento */}
              {(data.nivel_participacao || data.envolvimento_projetos) && (
                <div>
                  <h4 className="font-semibold mb-3">🎯 Participação e Engajamento</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Nível de participação", data.nivel_participacao)}
                    {renderField("Envolvimento em projetos", data.envolvimento_projetos)}
                    {renderField("Participa de comemorações", data.participa_comemoracoes)}
                    {renderField("Participa de reuniões", data.participa_reunioes)}
                    {renderField("Faz visitas", data.faz_visitas)}
                    {renderField("Faz acompanhamento", data.faz_acompanhamento)}
                  </div>
                </div>
              )}

              {/* Direitos e Consciência */}
              {(data.consciencia_direitos || data.exige_garantia) && (
                <div>
                  <h4 className="font-semibold mb-3">⚖️ Direitos e Consciência</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Consciência de direitos", data.consciencia_direitos)}
                    {renderField("Exige garantia", data.exige_garantia)}
                  </div>
                </div>
              )}

              {/* Autonomia do Estudante */}
              {(data.responsavel_alimentacao || data.responsavel_estudos) && (
                <div>
                  <h4 className="font-semibold mb-3">🎯 Autonomia do Estudante</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {renderField("Responsável alimentação", data.responsavel_alimentacao)}
                    {renderField("Responsável estudos", data.responsavel_estudos)}
                    {renderField("Responsável higiene", data.responsavel_higiene)}
                    {renderField("Responsável locomoção", data.responsavel_locomocao)}
                    {renderField("Responsável saúde", data.responsavel_saude)}
                    {renderField("Sai sozinho", data.sair_sozinho)}
                  </div>
                </div>
              )}

              {/* Cuidados Institucionais */}
              {data.cuidados_instituicao && (
                <div>
                  <h4 className="font-semibold mb-3">🏫 Cuidados Institucionais</h4>
                  <div className="space-y-1">
                    <p className="text-sm whitespace-pre-wrap">{data.cuidados_instituicao}</p>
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
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-6">
              {renderField("🎯 Objetivos Educacionais", data.objetivos_educacionais)}
              {renderField("📊 Dificuldades e Facilidades", data.dificuldades_facilidades)}
              {renderField("🛠️ Recursos de Apoio", data.recursos_apoio)}
              {renderField("👤 Sugestão de Auxiliar", data.sugestao_auxiliar)}
              {renderField("💭 Maior Desejo", data.maior_desejo)}
              {renderField("🎨 Interesse Artístico", data.interesse_artistico)}
              {renderField("🏃 Atividade Física", data.atividade_fisica)}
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
        {(data.frequentou_creche || data.frequentou_preescola) && (
          <AccordionItem value="creche">
            <AccordionTrigger>
              <div className="flex items-center">
                <Baby className="h-4 w-4 mr-2" />
                Creche e Pré-escola
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Frequentou creche", data.frequentou_creche)}
                {renderField("Idade início creche", data.idade_inicio_creche)}
                {renderField("Frequentou pré-escola", data.frequentou_preescola)}
                {data.frequentou_preescola === 'sim' && (
                  <>
                    {renderField("Instituição da Pré-escola", data.preescola_instituicao)}
                    {renderField("Período que Iniciou", data.preescola_periodo_inicio)}
                    {renderField("Período que Terminou", data.preescola_periodo_fim)}
                  </>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Alfabetização */}
        {(data.alfabetizado_onde) && (
          <AccordionItem value="alfabetizacao">
            <AccordionTrigger>
              <div className="flex items-center">
                <FileText className="h-4 w-4 mr-2" />
                Alfabetização
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Onde foi alfabetizado</p>
                <p className="text-sm whitespace-pre-wrap">{data.alfabetizado_onde}</p>
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Trajetória Escolar */}
        {(data.quantas_escolas || data.professor_em_sala || data.retencao) && (
          <AccordionItem value="trajetoria">
            <AccordionTrigger>
              <div className="flex items-center">
                <GraduationCap className="h-4 w-4 mr-2" />
                Trajetória Escolar
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Quantas escolas", data.quantas_escolas)}
                {renderField("Professor em sala", data.professor_em_sala)}
                {renderField("Retenção", data.retencao)}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Última Escola */}
        {(data.ultima_escola_nome) && (
          <AccordionItem value="ultima-escola">
            <AccordionTrigger>
              <div className="flex items-center">
                <GraduationCap className="h-4 w-4 mr-2" />
                Última Escola
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Nome da última escola", data.ultima_escola_nome)}
                {renderField("Tipo", data.tipo_ultima_escola)}
                {renderField("Cidade", data.cidade_ultima_escola)}
                {renderField("UF", data.uf_ultima_escola)}
                {renderField("Nível de ensino", data.nivel_ensino_ultima_escola)}
                {renderField("Turno", data.turno_ultima_escola)}
                {renderField("Ano/Série", data.ano_serie_ultima_escola)}
                {renderField("Ano de ingresso", data.ultima_escola_ano_ingresso)}
                {renderField("Ano de saída", data.ultima_escola_ano_saida)}
                {renderField("Endereço", data.ultima_escola_endereco)}
                {renderField("Idade de entrada", data.ultima_escola_idade_entrada)}
                {renderField("Período de permanência", data.ultima_escola_periodo_permanencia)}
                {renderField("Motivo da saída", data.motivo_saida_ultima_escola)}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* SRM */}
        {(data.usava_srm) && (
          <AccordionItem value="srm">
            <AccordionTrigger>
              <div className="flex items-center">
                <Laptop className="h-4 w-4 mr-2" />
                SRM - Sala de Recursos Multifuncionais
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Usava SRM", data.usava_srm)}
                {renderField("Frequência SRM", data.srm_frequencia)}
                {renderField("Motivo do encaminhamento para AEE", data.srm_motivo_aee)}
                {renderField("Mudanças percebidas após AEE", data.srm_mudancas)}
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
        {(data.reprovou || data.ja_reprovou) && (
          <AccordionItem value="reprovacao">
            <AccordionTrigger>
              <div className="flex items-center">
                <FileText className="h-4 w-4 mr-2" />
                Reprovação
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Já reprovou", data.ja_reprovou || data.reprovou)}
                {renderField("Quantas vezes", data.reprovou_quantas_vezes || data.quantas_vezes_reprovou)}
                {renderField("Série/Ano", data.reprovou_serie_ano)}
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

        {/* Acompanhamento Escolar */}
        {(data.acompanhamento_escolar || data.professor_em_sala || data.estudava_sozinho) && (
          <AccordionItem value="acompanhamento">
            <AccordionTrigger>
              <div className="flex items-center">
                <GraduationCap className="h-4 w-4 mr-2" />
                Acompanhamento Escolar
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Acompanhamento escolar", data.acompanhamento_escolar)}
                {renderField("Professor em sala", data.professor_em_sala)}
                {renderField("Estudava sozinho", data.estudava_sozinho)}
                {renderField("Especialidade de acompanhamento", data.especialidade_acompanhamento)}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}
        
        {/* Observações da Família */}
        {data.observacoes_familia && (
          <AccordionItem value="observacoes-familia">
            <AccordionTrigger>
              <div className="flex items-center">
                <FileText className="h-4 w-4 mr-2" />
                Observações da Família
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-1">
                <p className="text-sm whitespace-pre-wrap">{data.observacoes_familia}</p>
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
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-3">
                {renderField("Registrou desenvolvimento", data.registrou_desenvolvimento)}
                {data.dificuldades_facilidades_professores && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Dificuldades e facilidades observadas pelos professores</p>
                    <p className="text-sm whitespace-pre-wrap">{data.dificuldades_facilidades_professores}</p>
                  </div>
                )}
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

        {/* Desempenho Acadêmico */}
        {(data.disciplinas_desempenho || data.disciplinas_dificuldade) && (
          <AccordionItem value="desempenho">
            <AccordionTrigger>
              <div className="flex items-center">
                <GraduationCap className="h-4 w-4 mr-2" />
                Desempenho Acadêmico
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-3">
                {data.disciplinas_desempenho && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Disciplinas com melhor desempenho</p>
                    <p className="text-sm whitespace-pre-wrap">{data.disciplinas_desempenho}</p>
                  </div>
                )}
                {data.disciplinas_dificuldade && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Disciplinas com dificuldade</p>
                    <p className="text-sm whitespace-pre-wrap">{data.disciplinas_dificuldade}</p>
                  </div>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Histórico Escolar */}
        {data.historico_escolar && (
          <AccordionItem value="historico">
            <AccordionTrigger>
              <div className="flex items-center">
                <FileText className="h-4 w-4 mr-2" />
                Histórico Escolar Detalhado
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-1">
                <p className="text-sm whitespace-pre-wrap">{data.historico_escolar}</p>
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
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  {renderField("Há relatórios anteriores", data.ha_relatorios_anteriores)}
                  {renderField("Informação relevante", data.informacao_relevante)}
                  {renderField("Responsável pelo preenchimento", data.responsavel_preenchimento)}
                </div>
                {data.envolvimento_familia && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Envolvimento da família</p>
                    <p className="text-sm whitespace-pre-wrap">{data.envolvimento_familia}</p>
                  </div>
                )}
                {data.informacao_relevante_qual && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Qual informação relevante</p>
                    <p className="text-sm whitespace-pre-wrap">{data.informacao_relevante_qual}</p>
                  </div>
                )}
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
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {renderField("Ano de Ingresso", data.ano_ingresso)}
              {renderField("Escolaridade Atual", data.escolaridade_atual)}
              {renderField("Motivo do Encaminhamento", formatArray(data.motivo_encaminhamento))}
              {renderField("Situação Acadêmica", data.situacao_academica)}
            </div>
            
            {/* DEBUG: Mostrar dados brutos se nada renderizar */}
            {!data.ano_ingresso && !data.escolaridade_atual && 
             !data.motivo_encaminhamento && !data.situacao_academica && (
              <div className="text-xs text-muted-foreground mt-2 p-2 bg-muted/30 rounded">
                <p className="font-semibold mb-1">Dados disponíveis mas não renderizados:</p>
                <pre className="whitespace-pre-wrap">{JSON.stringify(data, null, 2)}</pre>
              </div>
            )}
          </div>
        );
      case 2:
        console.log('[PAEEDetails] Renderizando case 2, dados:', Object.keys(data));
        return (
          <div className="space-y-6">
            {/* Autonomia nas AVDs */}
            <div>
              <h4 className="font-semibold mb-3">💪 Autonomia nas Atividades de Vida Diária (AVDs)</h4>
              <div className="grid grid-cols-3 gap-4">
                {renderField("Alimentar-se", data.alimentar_se)}
                {renderField("Vestir-se", data.vestir_se)}
                {renderField("Tomar banho", data.tomar_banho)}
                {renderField("Usar banheiro", data.usar_banheiro)}
                {renderField("Cuidar da higiene", data.cuidar_higiene)}
                {renderField("Locomover-se", data.locomover_se)}
                {renderField("Escovar dentes", data.escovar_dentes)}
                {renderField("Pentear cabelo", data.pentear_cabelo)}
                {renderField("Utilizar banheiro", data.utilizar_banheiro)}
                {renderField("Organizar material escolar", data.organizar_material_escolar)}
                {renderField("Organizar/limpar lar", data.organizar_limpar_lar)}
                {renderField("Locomover em casa", data.locomover_casa)}
              </div>
            </div>

            {/* Comunicação */}
            <div>
              <h4 className="font-semibold mb-3 flex items-center">
                <MessageSquare className="h-4 w-4 mr-2" />
                💬 Comunicação e Compreensão
              </h4>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Forma de comunicação", formatArray(data.forma_comunicacao))}
                {renderField("Compreende comandos", data.compreende_comandos)}
                {renderField("Vocabulário", data.vocabulario)}
                {renderField("Expressa desejos", data.expressa_desejos)}
                {renderField("Como expressa desejos", data.como_expressa_desejos)}
              </div>
            </div>

            {/* Comportamento */}
            <div>
              <h4 className="font-semibold mb-3 flex items-center">
                <Smile className="h-4 w-4 mr-2" />
                😊 Comportamento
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
                {data.comportamento_irmaos && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Com irmãos</p>
                    <p className="text-sm">{formatArray(data.comportamento_irmaos)}</p>
                  </div>
                )}
                {data.comportamento_outras_pessoas && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Com outras pessoas</p>
                    <p className="text-sm">{formatArray(data.comportamento_outras_pessoas)}</p>
                  </div>
                )}
                {data.comportamento_responsaveis && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Com responsáveis</p>
                    <p className="text-sm">{formatArray(data.comportamento_responsaveis)}</p>
                  </div>
                )}
                {renderField("Temperamento", data.temperamento)}
                {renderField("Reação a frustrações", data.reacao_frustracoes)}
              </div>
            </div>

            {/* Socialização */}
            <div>
              <h4 className="font-semibold mb-3">👥 Socialização</h4>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Socializa com colegas", data.socializa_colegas)}
                {renderField("Socializa com adultos", data.socializa_adultos)}
                {renderField("Participa de atividades em grupo", data.participa_atividades_grupo)}
                {renderField("Brinca sozinho", data.brinca_sozinho)}
                {renderField("Brinca com outros", data.brinca_com_outros)}
              </div>
            </div>

            {/* Hábitos e Preferências */}
            <div>
              <h4 className="font-semibold mb-3 flex items-center">
                <Palette className="h-4 w-4 mr-2" />
                🎨 Hábitos e Preferências
              </h4>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Preferências de lazer", formatArray(data.preferencia_lazer))}
                {renderField("Qual lazer", data.qual_lazer)}
                {renderField("Atividades preferidas", data.atividades_preferidas)}
                {renderField("Fora da escola gosto", data.fora_escola_gosto)}
                {renderField("Gostaria de aprender", data.gostaria_aprender)}
                {renderField("Rotina diária", data.rotina_diaria)}
                {renderField("Horas de sono", data.horas_sono)}
                {renderField("Qualidade de sono", data.qualidade_sono)}
                {renderField("Alimentação", data.alimentacao)}
                {renderField("Restrições alimentares", data.restricoes_alimentares)}
              </div>
            </div>

            {/* Rotina Diária */}
            <div>
              <h4 className="font-semibold mb-3">🏠 Rotina Diária</h4>
              <div className="grid grid-cols-3 gap-4">
                {renderField("Acordar", data.acordar)}
                {renderField("Dormir", data.dormir)}
                {renderField("Estudar", data.estudar)}
                {renderField("Ir à escola", data.ir_escola)}
                {renderField("Ir a passeios", data.ir_passeios)}
                {renderField("Ir à casa de parentes", data.ir_casa_parentes)}
                {renderField("Interagir com pares", data.interagir_pares)}
                {renderField("Sair de casa sozinho", data.sair_casa_sozinho)}
              </div>
            </div>

            {/* Trabalho */}
            <div>
              <h4 className="font-semibold mb-3">💼 Trabalho</h4>
              <div className="grid grid-cols-2 gap-4">
                {renderField("Trabalha", data.trabalha)}
                {renderField("Possui filhos", data.possui_filhos)}
                {renderField("Dias de trabalho", formatArray(data.dias_trabalho))}
                {renderField("Horário de trabalho", data.horario_trabalho)}
                {renderField("Jornada de trabalho", data.jornada_trabalho)}
              </div>
            </div>

            {/* Perfil Pessoal */}
            <div>
              <h4 className="font-semibold mb-3">✨ Perfil Pessoal e Emocional</h4>
              <div className="space-y-3">
                {data.nome_completo && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Nome completo</p>
                    <p className="text-sm">{data.nome_completo}</p>
                  </div>
                )}
                {data.eu_sou && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Eu sou...</p>
                    <p className="text-sm whitespace-pre-wrap">{data.eu_sou}</p>
                  </div>
                )}
                {data.tres_palavras && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Três palavras que me descrevem</p>
                    <p className="text-sm whitespace-pre-wrap">{data.tres_palavras}</p>
                  </div>
                )}
                {data.meu_sonho && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Meu sonho</p>
                    <p className="text-sm whitespace-pre-wrap">{data.meu_sonho}</p>
                  </div>
                )}
                {data.gostaria_de_ser && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Gostaria de ser</p>
                    <p className="text-sm whitespace-pre-wrap">{data.gostaria_de_ser}</p>
                  </div>
                )}
                {data.objetivo_profissional && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Objetivo profissional</p>
                    <p className="text-sm whitespace-pre-wrap">{data.objetivo_profissional}</p>
                  </div>
                )}
                {data.objetivos_escola && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Objetivos na escola</p>
                    <p className="text-sm whitespace-pre-wrap">{data.objetivos_escola}</p>
                  </div>
                )}
                {data.faco_melhor && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Faço melhor</p>
                    <p className="text-sm whitespace-pre-wrap">{data.faco_melhor}</p>
                  </div>
                )}
                {data.aprendo_melhor_quando && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Aprendo melhor quando</p>
                    <p className="text-sm whitespace-pre-wrap">{data.aprendo_melhor_quando}</p>
                  </div>
                )}
                {data.fico_feliz_quando && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Fico feliz quando</p>
                    <p className="text-sm whitespace-pre-wrap">{data.fico_feliz_quando}</p>
                  </div>
                )}
                {data.me_divirto_quando && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Me divirto quando</p>
                    <p className="text-sm whitespace-pre-wrap">{data.me_divirto_quando}</p>
                  </div>
                )}
                {data.me_sinto_melhor_quando && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Me sinto melhor quando</p>
                    <p className="text-sm whitespace-pre-wrap">{data.me_sinto_melhor_quando}</p>
                  </div>
                )}
                {data.sinto_orgulho_quando && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Sinto orgulho quando</p>
                    <p className="text-sm whitespace-pre-wrap">{data.sinto_orgulho_quando}</p>
                  </div>
                )}
                {data.me_sinto_desafiado && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Me sinto desafiado</p>
                    <p className="text-sm whitespace-pre-wrap">{data.me_sinto_desafiado}</p>
                  </div>
                )}
                {data.nao_gosto_de && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Não gosto de</p>
                    <p className="text-sm whitespace-pre-wrap">{data.nao_gosto_de}</p>
                  </div>
                )}
                {data.tenho_medo_de && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Tenho medo de</p>
                    <p className="text-sm whitespace-pre-wrap">{data.tenho_medo_de}</p>
                  </div>
                )}
                {data.perco_calma_quando && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Perco a calma quando</p>
                    <p className="text-sm whitespace-pre-wrap">{data.perco_calma_quando}</p>
                  </div>
                )}
                {data.penso_muito_em && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Penso muito em</p>
                    <p className="text-sm whitespace-pre-wrap">{data.penso_muito_em}</p>
                  </div>
                )}
                {data.me_preocupa_atualmente && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Me preocupa atualmente</p>
                    <p className="text-sm whitespace-pre-wrap">{data.me_preocupa_atualmente}</p>
                  </div>
                )}
                {data.as_vezes_preocupado && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Às vezes preocupado</p>
                    <p className="text-sm whitespace-pre-wrap">{data.as_vezes_preocupado}</p>
                  </div>
                )}
                {renderField("Gênero", data.genero)}
                {renderField("Data de nascimento", formatDate(data.data_nascimento))}
                {renderField("Telefone", data.telefone_contato)}
                {renderField("E-mail", data.email)}
              </div>
            </div>

            {/* Necessidades de Apoio */}
            {data.necessita_apoio_outra_atividade && (
              <div>
                <h4 className="font-semibold mb-3">🤝 Necessidades de Apoio</h4>
                <p className="text-sm whitespace-pre-wrap">{data.necessita_apoio_outra_atividade}</p>
              </div>
            )}

            {/* Responsáveis do Estudante */}
            {data.responsaveis && Array.isArray(data.responsaveis) && data.responsaveis.length > 0 && (
              <div>
                <h4 className="font-semibold mb-3">👤 Responsáveis pelo Estudante</h4>
                {data.responsaveis.map((resp: any, idx: number) => (
                  <div key={idx} className="mb-4 p-4 border rounded-lg bg-muted/30">
                    <p className="font-medium mb-2">Responsável {idx + 1}</p>
                    <div className="grid grid-cols-2 gap-4">
                      {renderField("Nome", resp.nome)}
                      {renderField("Parentesco", resp.parentesco)}
                      {renderField("Telefone", resp.telefone)}
                      {renderField("E-mail", resp.email)}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Observações Adicionais */}
            {data.observacoes_adicionais && (
              <div>
                <h4 className="font-semibold mb-3">📝 Observações Adicionais</h4>
                <p className="text-sm whitespace-pre-wrap">{data.observacoes_adicionais}</p>
              </div>
            )}
          </div>
        );
      case 3:
        console.log('[PAEEDetails] Renderizando case 3 (renderModule4), dados:', Object.keys(data));
        return renderModule4(data);
      case 4:
        console.log('[PAEEDetails] Renderizando case 4 (renderModule5), dados:', Object.keys(data));
        return renderModule5(data);
      case 5:
        console.log('[PAEEDetails] Renderizando case 5 (renderModule6), dados:', Object.keys(data));
        return renderModule6(data);
      case 6:
        if (authLoading) {
          return (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          );
        }

        if (!authorizationData) {
          return (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Nenhum pedido de autorização encontrado.</p>
            </div>
          );
        }

        const wasAuthorized = authorizationData.authorized === true;
        const wasDenied = authorizationData.authorized === false;
        const isPending = authorizationData.requestStatus === 'pending_authorization';
        const isDraft = authorizationData.requestStatus === 'authorization_draft' || authorizationData.requestStatus === 'draft';

        return (
          <div className="space-y-6">
            {/* Status da Autorização */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-sm font-medium text-muted-foreground">Status da Resposta</span>
                <p className="text-sm mt-1">
                  {wasAuthorized && <Badge variant="default" className="bg-green-600">Autorizado</Badge>}
                  {wasDenied && <Badge variant="destructive">Não Autorizado</Badge>}
                  {isPending && <Badge variant="secondary">Aguardando Resposta</Badge>}
                  {isDraft && <Badge variant="outline">Rascunho</Badge>}
                  {!wasAuthorized && !wasDenied && !isPending && !isDraft && (
                    <span className="text-muted-foreground">Sem resposta</span>
                  )}
                </p>
              </div>

              {authorizationData.confirmedAt && (
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Confirmado pelo Administrador em</span>
                  <p className="text-sm mt-1">
                    {new Date(authorizationData.confirmedAt).toLocaleString('pt-BR')}
                  </p>
                </div>
              )}
            </div>

            {/* Informações do Autorizador */}
            {authorizationData.authorizerName && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Informações do Autorizador</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm font-medium text-muted-foreground">Nome</span>
                    <p className="text-sm mt-1">{authorizationData.authorizerName}</p>
                  </div>
                  
                  {authorizationData.authorizerType && (
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">Tipo</span>
                      <p className="text-sm mt-1">
                        {authorizationData.authorizerType === 'student' ? 'Estudante' : 'Responsável'}
                      </p>
                    </div>
                  )}

                  {authorizationData.authorizerAgeAtTime !== null && (
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">Idade na Autorização</span>
                      <p className="text-sm mt-1">
                        {authorizationData.authorizerAgeAtTime} anos
                        {authorizationData.authorizerWasMinor && (
                          <Badge variant="outline" className="ml-2">Menor</Badge>
                        )}
                      </p>
                    </div>
                  )}

                  {authorizationData.responseData?.cpf && (
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">CPF</span>
                      <p className="text-sm mt-1">{authorizationData.responseData.cpf}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Datas */}
            <div className="grid grid-cols-2 gap-4">
              {authorizationData.requestedAt && (
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Data da Solicitação</span>
                  <p className="text-sm mt-1">{new Date(authorizationData.requestedAt).toLocaleString('pt-BR')}</p>
                </div>
              )}

              {authorizationData.respondedAt && (
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Data da Resposta</span>
                  <p className="text-sm mt-1">{new Date(authorizationData.respondedAt).toLocaleString('pt-BR')}</p>
                </div>
              )}
            </div>

            {/* Observações */}
            {authorizationData.responseData?.observacoes && (
              <div>
                <span className="text-sm font-medium text-muted-foreground">Observações</span>
                <p className="text-sm mt-1 whitespace-pre-wrap">{authorizationData.responseData.observacoes}</p>
              </div>
            )}

            {/* Declaração de Recusa */}
            {wasDenied && authorizationData.refusalDeclarationData && (
              <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-md space-y-2">
                <h4 className="text-sm font-medium text-destructive">Declaração de Recusa</h4>
                <div className="space-y-2">
                  {authorizationData.refusalDeclarationData.responsavel_nome && (
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">Nome do Responsável</span>
                      <p className="text-sm mt-1">{authorizationData.refusalDeclarationData.responsavel_nome}</p>
                    </div>
                  )}
                  {authorizationData.refusalDeclarationData.grupo_cidade && (
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">Grupo/Cidade</span>
                      <p className="text-sm mt-1">{authorizationData.refusalDeclarationData.grupo_cidade}</p>
                    </div>
                  )}
                  {authorizationData.refusalDeclarationData.data_assinatura && (
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">Data da Assinatura</span>
                      <p className="text-sm mt-1">
                        {new Date(authorizationData.refusalDeclarationData.data_assinatura).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Nota sobre histórico completo */}
            <div className="mt-4 p-4 bg-muted/50 rounded-md">
              <p className="text-sm text-muted-foreground">
                💡 O histórico completo de todas as autorizações e reautorizações está disponível na aba "Autorizações".
              </p>
            </div>
          </div>
        );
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

  // Verificar se os dados do estudante foram carregados
  if (!paeeData.student) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-6xl">
          <DialogHeader>
            <DialogTitle>Erro ao carregar dados do estudante</DialogTitle>
          </DialogHeader>
          <div className="p-6">
            <p className="text-muted-foreground">
              Não foi possível carregar os dados do estudante. Você pode não ter permissão para visualizar estas informações.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  const moduleTitles = {
    1: "Informações educacionais atuais",
    2: "Dados pessoais do estudante",
    3: "Dados pessoais da família",
    4: "Escolarização prévia (família)",
    5: "Escolarização (instituição)",
    6: "Autorização para criação do PEI"
  };

  const completedModules = [1, 2, 3, 4, 5, 6].filter(moduleNum => {
    const module = modules[moduleNum];
    if (!module) return false;
    
    // Módulo 6 é especial: verifica completed flag (autorização)
    if (moduleNum === 6) {
      return module.completed === true;
    }
    
    // Outros módulos: verifica se module_data existe e tem conteúdo
    return module.module_data && Object.keys(module.module_data).length > 0;
  }).length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl">Detalhes do PAEE</DialogTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                navigate(`/paee-consolidated/${paeeId}`);
                onOpenChange(false);
              }}
              className="flex items-center gap-2 mr-10"
            >
              <FileText className="h-4 w-4" />
              Ver Dados Consolidados
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Header with Student Info */}
          <div className="bg-muted/50 p-6 rounded-lg space-y-4">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-lg mb-2">
                  {paeeData.student?.name || 'Nome não disponível'}
                  {paeeData.student?.identifier && (
                    <span className="text-sm text-muted-foreground ml-2">
                      (Matrícula: {paeeData.student.identifier})
                    </span>
                  )}
                </h3>
                <div className="space-y-2 text-sm">
                  <p><span className="text-muted-foreground">E-mail:</span> {paeeData.student?.email || 'Não disponível'}</p>
                  <p><span className="text-muted-foreground">Data de Nascimento:</span> {paeeData.student?.birth_date ? formatDate(paeeData.student.birth_date) : 'Não disponível'}</p>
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
                    {(() => {
                      const module = modules[moduleNum];
                      if (!module) return null;
                      
                      // Debug
                      console.log(`[PAEEDetails] Módulo ${moduleNum}:`, {
                        hasModuleData: !!module.module_data,
                        dataKeys: module.module_data ? Object.keys(module.module_data).length : 0,
                        completed: module.completed
                      });
                      
                      // Módulo 2: verificar completed flag
                      if (moduleNum === 2) {
                        return module.completed && (
                          <Badge className="ml-2 bg-green-50 text-green-700 border-green-200 hover:bg-green-50 hover:text-green-700">
                            Completo
                          </Badge>
                        );
                      }
                      
                      // Outros módulos: verificar module_data
                      const hasData = module.module_data && Object.keys(module.module_data).length > 0;
                      return hasData && (
                        <Badge className="ml-2 bg-green-50 text-green-700 border-green-200 hover:bg-green-50 hover:text-green-700">
                          Completo
                        </Badge>
                      );
                    })()}
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  {(() => {
                    const moduleData = modules[moduleNum]?.module_data;
                    console.log(`[PAEEDetails] Renderizando módulo ${moduleNum}:`, {
                      exists: !!moduleData,
                      keys: moduleData ? Object.keys(moduleData) : []
                    });
                    return renderModuleContent(moduleNum, moduleData);
                  })()}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          {/* PEIs */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-lg">PEIs do Estudante</h3>
              {hasPermission('add_pei') && (
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => setShowPEIForm(!showPEIForm)}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Novo PEI
                </Button>
              )}
            </div>

            {/* Formulário inline para criar PEI */}
            {showPEIForm && (
              <div className="p-4 border rounded-lg bg-muted/30 space-y-4">
                <div className="space-y-2">
                  <Label>Selecione a Matrícula do Estudante *</Label>
                  <Select 
                    value={selectedBondId} 
                    onValueChange={setSelectedBondId}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Escolha a matrícula" />
                    </SelectTrigger>
                    <SelectContent>
                      {studentBonds.map((bond) => (
                        <SelectItem key={bond.id} value={bond.id}>
                          <div className="flex flex-col">
                            <span className="font-medium">
                              Mat. {bond.identifier}
                            </span>
                            {bond.course && bond.turno ? (
                              <span className="text-xs text-muted-foreground">
                                {bond.course.name} • {bond.turno}
                              </span>
                            ) : (
                              <span className="text-xs text-destructive">
                                ⚠️ Curso não definido - edite o vínculo
                              </span>
                            )}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Semestre Letivo *</Label>
                  <Input
                    value={schoolSemester}
                    onChange={(e) => setSchoolSemester(e.target.value)}
                    placeholder="Ex: 2025.1, 2025.2"
                  />
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    onClick={handleCreatePEI}
                    disabled={creatingPEI || !selectedBondId || !schoolSemester}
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
                      setSelectedBondId('');
                      setSchoolSemester('');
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
                    rais={rais}
                    onViewModules={(peiId) => {
                      onOpenChange(false);
                      navigate(`/pei-consolidated/${peiId}`);
                    }}
                    onEdit={handleEditPEI}
                    onDelete={(peiId) => setDeletingPEIId(peiId)}
                  />
                ))}
              </div>
              ) : !showPEIForm && hasPermission('add_pei') ? (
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
              ) : !showPEIForm ? (
                <div className="text-center py-8 border-2 border-dashed rounded-lg">
                  <p className="text-sm text-muted-foreground">Nenhum PEI criado ainda</p>
                </div>
              ) : null}
          </div>
        </div>
      </DialogContent>

      {/* Dialog de confirmação de exclusão */}
      <AlertDialog open={!!deletingPEIId} onOpenChange={() => setDeletingPEIId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este PEI? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePEI} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
}
