import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuthorizationRequests } from '@/hooks/useAuthorizationRequests';
import { useAuthorizationData } from '@/hooks/useAuthorizationData';
import { useUnifiedPermissions } from '@/hooks/useUnifiedPermissions';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, CheckCircle2, XCircle, AlertCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { RefusalDeclaration } from '@/components/peis/RefusalDeclaration';
import { formatDateTimeBR } from '@/lib/dateUtils';
import { ConfirmActionDialog } from '@/components/ui/confirm-action-dialog';

interface Module6FormProps {
  data: any;
  onSave: (data: any, completed?: boolean) => void;
  paeeId: string;
}

export const Module6Form: React.FC<Module6FormProps> = ({ data, onSave, paeeId }) => {
  const [userRole, setUserRole] = useState<'creator' | 'authorizer' | null>(null);
  const [paeeData, setPaeeData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showResponseForm, setShowResponseForm] = useState(false);
  const [response, setResponse] = useState<'authorized' | 'denied' | null>(null);
  const [responseData, setResponseData] = useState({
    nome_autorizador: '',
    cpf_autorizador: '',
    assinatura: '',
    observacoes: ''
  });
  const [sendingResponse, setSendingResponse] = useState(false);
  const [authorizerName, setAuthorizerName] = useState<string>('');
  const [cpfError, setCpfError] = useState<string>('');
  const [justRespondedRequest, setJustRespondedRequest] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [refusalData, setRefusalData] = useState<any>(null);
  const [grupoCidade, setGrupoCidade] = useState<string>('');
  const [showReforwardDialog, setShowReforwardDialog] = useState(false);
  const [confirmerData, setConfirmerData] = useState<{name: string; email: string} | null>(null);

  const { hasPermission, loading: permissionsLoading } = useUnifiedPermissions();

  const {
    activeRequest,
    loading: requestLoading,
    sendRequest,
    cancelRequest,
    respondRequest,
    confirmResponse,
    refreshRequest,
    reforwardAuthorization
  } = useAuthorizationRequests(paeeId);

  const { data: authData, loading: authDataLoading } = useAuthorizationData(paeeId);

  useEffect(() => {
    loadPAEEData();
    loadRefusalData();
  }, [paeeId]);

  useEffect(() => {
    const fetchConfirmerData = async () => {
      if (activeRequest?.status === 'completed' && activeRequest.confirmed_by) {
        try {
          const { data, error } = await supabase
            .from('users')
            .select('name, email')
            .eq('id', activeRequest.confirmed_by)
            .single();
          
          if (!error && data) {
            setConfirmerData(data);
          }
        } catch (error) {
          console.error('Erro ao buscar dados do confirmador:', error);
        }
      }
    };
    
    fetchConfirmerData();
  }, [activeRequest?.status, activeRequest?.confirmed_by]);

  const loadPAEEData = async () => {
    try {
      setLoading(true);

      // Buscar dados do usuário atual
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const { data: userData } = await supabase
        .from('users')
        .select('id, name, email, birth_date')
        .eq('email', user.email)
        .single();

      if (!userData) throw new Error('Dados do usuário não encontrados');

      // Buscar PAEE básico
      const { data: paee } = await supabase
        .from('paees')
        .select('id, authorization_status, student_id, created_by')
        .eq('id', paeeId)
        .single();

      if (!paee) throw new Error('PAEE não encontrado');

      // Buscar dados do estudante
      const { data: student } = await supabase
        .from('users')
        .select('id, name, birth_date, responsible_id')
        .eq('id', paee.student_id)
        .single();

      if (!student) throw new Error('Dados do estudante não encontrados');

      // Se tiver responsável, buscar dados
      let responsibleName = '';
      if (student.responsible_id) {
        const { data: responsible } = await supabase
          .from('users')
          .select('name')
          .eq('id', student.responsible_id)
          .single();
        
        responsibleName = responsible?.name || '';
      }

      // Criar objeto no formato esperado
      const enrichedPaee = {
        ...paee,
        student: {
          ...student,
          responsible: { name: responsibleName }
        }
      };

      setPaeeData(enrichedPaee);

      // Determinar papel do usuário
      const isStudent = userData.id === student.id;
      const isResponsible = student.responsible_id === userData.id;
      const isCreator = paee.created_by === userData.id;

      console.log('[Module6Form] 🔍 Diagnóstico de Role:', {
        userData_id: userData.id,
        userData_email: userData.email,
        paee_created_by: paee.created_by,
        student_id: student.id,
        student_responsible_id: student.responsible_id,
        isCreator,
        isResponsible,
        isStudent
      });

      if (isResponsible || isStudent) {
        setUserRole('authorizer');
        
        // Determinar nome do autorizador
        const authName = isStudent 
          ? userData.name || ''
          : responsibleName;
        
        setAuthorizerName(authName);
        console.log('[Module6Form] ✅ UserRole determinado: authorizer');
      } else if (isCreator) {
        setUserRole('creator');
        console.log('[Module6Form] ✅ UserRole determinado: creator');
      } else {
        console.log('[Module6Form] ⚠️ UserRole não determinado (null)');
      }
    } catch (error: any) {
      console.error('Error loading PAEE data:', error);
      toast.error('Erro ao carregar dados do PAEE');
    } finally {
      setLoading(false);
    }
  };

  const loadRefusalData = async () => {
    try {
      if (!paeeId) return;

      // Buscar dados do PAEE com refusal_declaration_data e student_id
      const { data: paeeRecord } = await supabase
        .from('paees')
        .select('refusal_declaration_data, student_id')
        .eq('id', paeeId)
        .single();

      if (!paeeRecord?.refusal_declaration_data) return;

      // Buscar dados do estudante para verificar se tem responsável
      const { data: student } = await supabase
        .from('users')
        .select('id, birth_date, responsible_id')
        .eq('id', paeeRecord.student_id)
        .single();

      if (!student) return;

      // Determinar ID do autorizador (estudante maior ou responsável)
      const today = new Date();
      const birthDate = new Date(student.birth_date);
      const age = today.getFullYear() - birthDate.getFullYear();
      const isMinor = age < 18;

      const authorizerId = isMinor && student.responsible_id 
        ? student.responsible_id 
        : student.id;

      // Buscar grupo do autorizador
      const { data: userGroup } = await supabase
        .from('user_profiles')
        .select(`
          profiles!inner(
            groups!inner(name)
          )
        `)
        .eq('user_id', authorizerId)
        .limit(1)
        .single();

      const groupName = userGroup?.profiles?.groups?.name || 'Não identificado';

      // Atualizar dados de recusa com o grupo correto
      setRefusalData({
        ...(paeeRecord.refusal_declaration_data as Record<string, any>),
        grupo_cidade: groupName
      });
    } catch (error) {
      console.error('Erro ao carregar dados de recusa:', error);
    }
  };

  const calculateAge = (birthDate: string): number => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const formatCPF = (value: string): string => {
    const numbers = value.replace(/\D/g, '');
    const limited = numbers.slice(0, 11);
    
    if (limited.length <= 3) return limited;
    if (limited.length <= 6) return `${limited.slice(0, 3)}.${limited.slice(3)}`;
    if (limited.length <= 9) return `${limited.slice(0, 3)}.${limited.slice(3, 6)}.${limited.slice(6)}`;
    return `${limited.slice(0, 3)}.${limited.slice(3, 6)}.${limited.slice(6, 9)}-${limited.slice(9)}`;
  };

  const validateCPF = (cpf: string): boolean => {
    const numbers = cpf.replace(/\D/g, '');
    
    if (numbers.length !== 11) return false;
    if (/^(\d)\1{10}$/.test(numbers)) return false;
    
    let sum = 0;
    let remainder;
    
    for (let i = 1; i <= 9; i++) {
      sum += parseInt(numbers.substring(i - 1, i)) * (11 - i);
    }
    remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(numbers.substring(9, 10))) return false;
    
    sum = 0;
    for (let i = 1; i <= 10; i++) {
      sum += parseInt(numbers.substring(i - 1, i)) * (12 - i);
    }
    remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(numbers.substring(10, 11))) return false;
    
    return true;
  };

  const handleSendRequest = async () => {
    try {
      await sendRequest();
      toast.success('Solicitação de autorização enviada com sucesso');
      await refreshRequest();
    } catch (error: any) {
      toast.error(error.message || 'Erro ao enviar solicitação');
    }
  };

  const handleCancelRequest = async () => {
    if (!activeRequest) return;
    try {
      await cancelRequest(activeRequest.id, 'admin');
      toast.success('Solicitação cancelada');
      await refreshRequest();
    } catch (error: any) {
      toast.error(error.message || 'Erro ao cancelar solicitação');
    }
  };

  const handleSubmitResponse = async () => {
    if (!activeRequest || !response) return;

    if (!responseData.nome_autorizador || !responseData.cpf_autorizador || !responseData.assinatura) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    if (!validateCPF(responseData.cpf_autorizador)) {
      toast.error('CPF inválido');
      setCpfError('CPF inválido');
      return;
    }

    try {
      setSendingResponse(true);
      await respondRequest(activeRequest.id, response, responseData);
      setJustRespondedRequest(activeRequest.id);
      toast.success('Resposta enviada com sucesso');
      setShowResponseForm(false);
      
      // Forçar refresh com delay para garantir que o edge function completou
      await new Promise(resolve => setTimeout(resolve, 500));
      await refreshRequest();
      
      // Persistir rascunho de resposta
      onSave({
        response_draft: response,
        response_data: responseData,
        responded_at: new Date().toISOString()
      });
    } catch (error: any) {
      toast.error(error.message || 'Erro ao enviar resposta');
    } finally {
      setSendingResponse(false);
    }
  };

  const handleConfirmResponse = async (action: 'follow' | 'conclude') => {
    if (!activeRequest) return;
    try {
      await confirmResponse(activeRequest.id, action);
      toast.success(action === 'follow' ? 'Autorização confirmada' : 'Processo concluído');
      await refreshRequest();
      await loadPAEEData();
      
      // Persistir confirmação no estado do módulo
      if (action === 'follow') {
        onSave({
          authorization_status: 'authorized',
          confirmed_at: new Date().toISOString(),
          confirmed: true
        }, true); // completed = true
      } else {
        onSave({
          authorization_status: 'denied',
          confirmed_at: new Date().toISOString(),
          confirmed: true
        }, true); // completed = true (mas negado)
      }
    } catch (error: any) {
      // Tratamento de erros específicos
      const errorMessage = error.message?.toLowerCase() || '';
      
      if (errorMessage.includes('permission') || errorMessage.includes('insufficient')) {
        toast.error('Você não tem permissão para confirmar esta autorização');
      } else if (errorMessage.includes('already') || errorMessage.includes('conflict')) {
        toast.error('Esta autorização já foi confirmada por outro usuário');
        await refreshRequest();
      } else if (errorMessage.includes('policy')) {
        toast.error('Acesso negado. Verifique suas permissões');
      } else {
        toast.error('Erro ao confirmar resposta');
      }
      
      console.error('Erro ao confirmar autorização:', error);
    }
  };

  const handleOpenReforwardDialog = () => {
    setShowReforwardDialog(true);
  };

  const handleConfirmReforward = async () => {
    // Prevenir múltiplos cliques
    if (sending) {
      console.log('⚠️ Botão já está processando, ignorando clique');
      return;
    }
    
    setSending(true);
    try {
      const success = await reforwardAuthorization();
      if (success) {
        await loadPAEEData();
        setShowReforwardDialog(false);
      }
    } finally {
      setSending(false);
    }
  };

  // ✅ PASSO 3: Logs de debug para monitorar estado do formulário
  useEffect(() => {
    console.log('[Module6Form] 🔍 Estado atual:', {
      userRole,
      activeRequest: activeRequest?.id,
      activeRequestStatus: activeRequest?.status,
      showResponseForm,
      loading,
      requestLoading,
      permissionsLoading,
      hasEditPaee: hasPermission('edit_paee')
    });
  }, [userRole, activeRequest, showResponseForm, loading, requestLoading, permissionsLoading, hasPermission]);

  if (loading || requestLoading || authDataLoading || permissionsLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2 text-sm text-muted-foreground">
          {permissionsLoading ? 'Carregando permissões...' : 'Carregando...'}
        </span>
      </div>
    );
  }

  // Status atual da autorização
  const authStatus = paeeData?.authorization_status;

  // Determinar o status real baseado no histórico
  const getRealStatus = () => {
    // Se não temos dados de autorização ainda, mostrar pending
    if (!authData) {
      return authStatus || 'pending';
    }

    // ✅ PRIORIDADE 1: Verificar solicitação ATIVA primeiro (permite reautorizações)
    if (authData.requestStatus === 'pending_authorization') {
      return 'pending_authorization';
    }
    
    if (authData.requestStatus === 'authorization_draft') {
      return 'authorization_draft';
    }
    
    // ✅ PRIORIDADE 2: Se cancelada, verificar histórico para contexto
    if (authData.requestStatus === 'cancelled_by_admin' || 
        authData.requestStatus === 'cancelled_by_authorizer') {
      if (authData.authorized === true) {
        return 'authorized';
      }
      if (authData.authorized === false) {
        return 'denied';
      }
      return 'pending_authorization';
    }

    // ✅ PRIORIDADE 3: Verificar histórico SOMENTE se não há solicitação ativa
    if (authData.authorized === true) {
      return 'authorized';
    }
    
    if (authData.authorized === false) {
      return 'denied';
    }
    
    // Fallback para o status da tabela paees
    return authStatus || 'pending';
  };

  const realStatus = getRealStatus();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Autorização para Criação do PEI</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Explicação */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Para criar o Plano Educacional Individualizado (PEI), é necessária a autorização do 
              {paeeData?.student?.birth_date && calculateAge(paeeData.student.birth_date) < 18
                ? ' responsável legal'
                : ' próprio estudante'}.
            </AlertDescription>
          </Alert>

          {/* STATUS: AUTHORIZED */}
          {realStatus === 'authorized' && (
            <>
              <Alert className="border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800">
                <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                <AlertDescription>
                  <p className="font-semibold text-green-800 dark:text-green-300 mb-3">
                    Autorização Concedida
                  </p>
                  
                  {/* Dados do Autorizador */}
                  {authData && (
                    <div className="space-y-2 text-sm text-green-700 dark:text-green-400">
                      {authData.authorizerName && (
                        <p><strong>Autorizador:</strong> {authData.authorizerName}</p>
                      )}
                      {authData.responseData?.cpf_autorizador && (
                        <p><strong>CPF:</strong> {authData.responseData.cpf_autorizador}</p>
                      )}
                      {authData.authorizationDate && (
                        <p>
                          <strong>Data:</strong> {formatDateTimeBR(authData.authorizationDate)}
                        </p>
                      )}
                      {authData.notes && (
                        <p><strong>Observações:</strong> {authData.notes}</p>
                      )}
                    </div>
                  )}
                </AlertDescription>
              </Alert>
              
              {/* BOTÃO REENCAMINHAR - Creator pode solicitar nova autorização a qualquer momento */}
              {(userRole === 'creator' || hasPermission('edit_paee')) && (
                <Button 
                  onClick={handleOpenReforwardDialog}
                  variant="outline"
                  disabled={sending}
                  className="w-full mt-3"
                >
                  {sending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                  Reencaminhar Solicitação de Autorização
                </Button>
              )}
            </>
          )}

          {/* STATUS: DENIED */}
          {realStatus === 'denied' && (
            <>
              <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertDescription>
                  Autorização não concedida
                </AlertDescription>
              </Alert>
              
              {/* Botão de Declaração de Recusa */}
              {refusalData && paeeData?.student?.name && (
                <div className="mt-3">
                  <RefusalDeclaration
                    paeeId={paeeId}
                    studentName={paeeData.student.name}
                    refusalData={refusalData}
                  />
                </div>
              )}
              
              {/* BOTÃO REENCAMINHAR - Creator pode solicitar nova autorização a qualquer momento */}
              {(userRole === 'creator' || hasPermission('edit_paee')) && (
                <Button 
                  onClick={handleOpenReforwardDialog}
                  variant="outline"
                  disabled={sending}
                  className="w-full mt-3"
                >
                  {sending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                  Reencaminhar Solicitação de Autorização
                </Button>
              )}
            </>
          )}

          {/* Interface para CRIADOR (CLAI/Admin) ou quem tem edit_paee */}
          {(userRole === 'creator' || hasPermission('edit_paee')) && (
            <div className="space-y-4">
              {!activeRequest && realStatus !== 'authorized' && realStatus !== 'denied' && (
                <Button onClick={handleSendRequest} className="w-full">
                  Solicitar Autorização para Criação do PEI
                </Button>
              )}

              {activeRequest?.status === 'pending_authorization' && (
                <Alert className="border-yellow-200 bg-yellow-50">
                  <Clock className="h-4 w-4 text-yellow-600" />
                  <AlertDescription className="text-yellow-800">
                    Aguardando resposta do responsável/estudante...
                  </AlertDescription>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCancelRequest}
                    className="mt-2"
                  >
                    Cancelar Solicitação
                  </Button>
                </Alert>
              )}

              {activeRequest?.status === 'authorization_draft' && hasPermission('edit_paee') && (
                <Alert className="border-purple-200 bg-purple-50">
                  <AlertCircle className="h-4 w-4 text-purple-600" />
                  <AlertDescription className="text-purple-800">
                    Resposta recebida! Revise e confirme a decisão.
                  </AlertDescription>
                  <div className="mt-4 space-y-2">
                    <div className="p-3 bg-white rounded border">
                      <p className="text-sm font-medium">Decisão: {activeRequest.response === 'authorized' ? '✅ Autorizado' : '❌ Não autorizado'}</p>
                      {activeRequest.response_data && (
                        <div className="mt-2 text-sm text-muted-foreground">
                          <p>Nome: {activeRequest.response_data.nome_autorizador}</p>
                          <p>CPF: {activeRequest.response_data.cpf_autorizador}</p>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleConfirmResponse('follow')}
                        className="flex-1"
                      >
                        {activeRequest.response === 'authorized' ? 'Confirmar Autorização' : 'Confirmar Recusa'}
                      </Button>
                    </div>
                  </div>
                </Alert>
              )}

              {/* Status: Autorização Confirmada pelo Administrador */}
              {activeRequest?.status === 'completed' && (
                <Alert className="border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800">
                  <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                  <AlertDescription>
                    <p className="font-medium mb-1 text-green-800 dark:text-green-300">
                      Autorização confirmada pelo administrador
                    </p>
                    
                    {confirmerData && (
                      <div className="mt-2 text-sm text-green-700 dark:text-green-400 space-y-1">
                        <p><strong>Confirmado por:</strong> {confirmerData.name}</p>
                        <p><strong>E-mail:</strong> {confirmerData.email}</p>
                        <p><strong>Data de confirmação:</strong> {activeRequest.confirmed_at ? formatDateTimeBR(activeRequest.confirmed_at) : 'Data não disponível'}</p>
                      </div>
                    )}
                    
                    <div className="mt-3 pt-3 border-t border-green-200 dark:border-green-700">
                      <p className="text-xs text-green-600 dark:text-green-500 italic">
                        ℹ️ Veja os dados do autorizador (responsável/aluno) no card acima
                      </p>
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              {/* Status: Solicitação Cancelada pelo Admin */}
              {activeRequest?.status === 'cancelled_by_admin' && (
                <Alert className="border-border bg-muted/50">
                  <XCircle className="h-4 w-4 text-muted-foreground" />
                  <AlertDescription>
                    <p className="font-medium mb-1 text-foreground">Solicitação cancelada pelo administrador</p>
                    <p className="text-sm text-muted-foreground">
                      Cancelada em {activeRequest.responded_at ? formatDateTimeBR(activeRequest.responded_at) : formatDateTimeBR(activeRequest.updated_at)}
                    </p>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {/* Interface para AUTORIZADOR (Responsável/Estudante) */}
          {userRole === 'authorizer' && (
            <div className="space-y-4">
              {/* BOTÃO RESPONDER SOLICITAÇÃO (inclui re-responder após cancelamento) */}
              {(activeRequest?.status === 'pending_authorization' || activeRequest?.status === 'cancelled_by_authorizer') && !showResponseForm && (
                <>
                  {activeRequest?.status === 'cancelled_by_authorizer' && (
                    <Alert className="border-orange-200 bg-orange-50 mb-3">
                      <AlertCircle className="h-4 w-4 text-orange-600" />
                      <AlertDescription className="text-orange-800 text-sm">
                        Você cancelou sua resposta anterior. Você pode enviar uma nova resposta abaixo.
                      </AlertDescription>
                    </Alert>
                  )}
                  <Button 
                    onClick={() => {
                      setShowResponseForm(true);
                      setResponse(null); // Limpar decisão anterior
                      setCpfError(''); // Limpar erro de CPF
                      setResponseData({
                        nome_autorizador: authorizerName,
                        cpf_autorizador: '',
                        assinatura: '',
                        observacoes: ''
                      });
                    }} 
                    className="w-full"
                  >
                    {activeRequest?.status === 'cancelled_by_authorizer' ? 'Responder Novamente' : 'Responder Solicitação'}
                  </Button>
                </>
              )}

              {showResponseForm && (
                <Card className="border-primary">
                  <CardHeader>
                    <CardTitle className="text-lg">Sua Resposta</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label className="text-base font-semibold mb-3 block">Decisão *</Label>
                      <RadioGroup
                        value={response || ''}
                        onValueChange={(value) => setResponse(value as 'authorized' | 'denied')}
                      >
                        <div className="flex items-center space-x-2 p-3 border rounded hover:bg-accent">
                          <RadioGroupItem value="authorized" id="authorized" />
                          <Label htmlFor="authorized" className="flex-1 cursor-pointer">
                            ✅ Autorizo a criação do PEI
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2 p-3 border rounded hover:bg-accent">
                          <RadioGroupItem value="denied" id="denied" />
                          <Label htmlFor="denied" className="flex-1 cursor-pointer">
                            ❌ Não autorizo a criação do PEI
                          </Label>
                        </div>
                      </RadioGroup>
                    </div>

                    <div>
                      <Label htmlFor="nome_autorizador">Nome Completo *</Label>
                      <Input
                        id="nome_autorizador"
                        value={responseData.nome_autorizador}
                        onChange={(e) => setResponseData({ ...responseData, nome_autorizador: e.target.value })}
                        placeholder="Seu nome completo"
                        disabled
                        className="bg-muted"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Nome preenchido automaticamente com base no seu cadastro
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="cpf_autorizador">CPF *</Label>
                      <Input
                        id="cpf_autorizador"
                        value={responseData.cpf_autorizador}
                        onChange={(e) => {
                          const formatted = formatCPF(e.target.value);
                          setResponseData({ ...responseData, cpf_autorizador: formatted });
                          
                          if (formatted.replace(/\D/g, '').length === 11) {
                            if (!validateCPF(formatted)) {
                              setCpfError('CPF inválido');
                            } else {
                              setCpfError('');
                            }
                          } else {
                            setCpfError('');
                          }
                        }}
                        placeholder="000.000.000-00"
                        className={cpfError ? 'border-red-500 focus-visible:ring-red-500' : ''}
                      />
                      {cpfError && (
                        <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                          <XCircle className="h-3 w-3" />
                          {cpfError}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="assinatura">Assinatura Digital (nome completo) *</Label>
                      <Input
                        id="assinatura"
                        value={responseData.assinatura}
                        onChange={(e) => setResponseData({ ...responseData, assinatura: e.target.value })}
                        placeholder="Digite seu nome como assinatura"
                      />
                    </div>

                    <div>
                      <Label htmlFor="observacoes">Observações (opcional)</Label>
                      <Textarea
                        id="observacoes"
                        value={responseData.observacoes}
                        onChange={(e) => setResponseData({ ...responseData, observacoes: e.target.value })}
                        placeholder="Comentários adicionais"
                        rows={3}
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button
                        onClick={handleSubmitResponse}
                        disabled={sendingResponse || !response}
                        className="flex-1"
                      >
                        {sendingResponse ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Enviando...
                          </>
                        ) : (
                          'Enviar Resposta'
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setShowResponseForm(false);
                          setResponse(null);
                          setCpfError('');
                        }}
                      >
                        Cancelar
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {(activeRequest?.status === 'authorization_draft' || justRespondedRequest === activeRequest?.id) && (
                <Alert className="border-blue-200 bg-blue-50">
                  <AlertCircle className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-blue-800">
                    <p className="font-medium mb-1">Sua resposta foi enviada</p>
                    <p className="text-sm mb-3">
                      Aguardando confirmação do administrador.
                    </p>
                    <Button
                      onClick={async () => {
                        await cancelRequest(activeRequest.id, 'authorizer');
                        setJustRespondedRequest(null);
                        setShowResponseForm(false);
                        setResponse(null);
                        setCpfError('');
                        setResponseData({
                          nome_autorizador: authorizerName,
                          cpf_autorizador: '',
                          assinatura: '',
                          observacoes: ''
                        });
                      }}
                      variant="outline"
                      className="w-full border-red-300 text-red-700 hover:bg-red-50"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Cancelar Minha Resposta
                    </Button>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {/* Histórico removido - implementar se necessário */}
        </CardContent>
      </Card>

      <ConfirmActionDialog
        open={showReforwardDialog}
        onOpenChange={setShowReforwardDialog}
        title="Confirmar Reencaminhamento"
        description="Tem certeza que deseja reencaminhar a solicitação de autorização? Uma nova solicitação será enviada ao responsável/aluno."
        actionLabel="Reencaminhar"
        variant="default"
        onConfirm={handleConfirmReforward}
        loading={sending}
      />
    </div>
  );
};
