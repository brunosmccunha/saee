import React, { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon, AlertTriangle, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { validateCPF } from '@/components/users/userUtils';
import { useAuthorizationHistory } from '@/hooks/useAuthorizationHistory';
import { AuthorizationTimeline } from './AuthorizationTimeline';
import { ReauthorizationAlert } from './ReauthorizationAlert';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { getCurrentDateBR, isValidAuthorizationDate } from '@/lib/dateUtils';
import { useQueryClient } from '@tanstack/react-query';
import { deleteAuthorizationNotifications } from '@/utils/notificationCleanup';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Module2FormProps {
  data: any;
  onSave: (data: any, completed?: boolean) => void;
  paeeId: string;
}

export const Module2Form: React.FC<Module2FormProps> = ({ data, onSave, paeeId }) => {
  const [studentData, setStudentData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<'creator' | 'authorizer' | null>(null);
  const [paeeData, setPaeeData] = useState<any>(null);
  const [pendingDecision, setPendingDecision] = useState<{
    type: 'authorize' | 'deny';
    notes?: string;
  } | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const {
    history,
    requiresReauth,
    currentAge,
    studentBirthDate,
    loading: historyLoading,
    checkMajorityTransition,
    addAuthorization,
  } = useAuthorizationHistory(paeeId);
  
  const form = useForm({
    defaultValues: data || {
      autoriza_avaliacao: '',
      nome_autorizador: '',
      cpf_autorizador: '',
      grau_parentesco: '',
      data_autorizacao: '',
      assinatura: '',
      notes: ''
    }
  });

  const calculateAge = (birthDate: string) => {
    if (!birthDate) return 18;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  React.useEffect(() => {
    const checkUserRole = async () => {
      try {
        console.log('[Auth] ===== CHECK USER ROLE =====');
        console.log('[Auth] PAEE ID:', paeeId);
        
        const { data: { user } } = await supabase.auth.getUser();
        if (!user?.email) return;

        console.log('[Auth] User email:', user.email);

        const { data: userData } = await supabase
          .from('users')
          .select('id')
          .eq('email', user.email)
          .single();

        if (!userData) return;

        console.log('[Auth] User data:', userData);

        const { data: fetchedPaeeData } = await supabase
          .from('paees')
          .select(`
            created_by,
            student_id,
            authorization_status,
            requires_reauthorization,
            student:users!paees_student_id_fkey(
              id, 
              responsible_id,
              name,
              birth_date
            )
          `)
          .eq('id', paeeId)
          .single();

        if (!fetchedPaeeData) return;

        console.log('[Auth] PAEE Data fetched:', fetchedPaeeData);
        console.log('[Auth] Student responsible_id:', fetchedPaeeData?.student?.responsible_id);

        setPaeeData(fetchedPaeeData);

        const studentData = fetchedPaeeData.student;
        const responsibleId = studentData?.responsible_id;

        console.log('[Auth] User ID:', userData.id);
        console.log('[Auth] Responsible ID from student:', responsibleId);

        // Determine user role
        if (userData.id === fetchedPaeeData.student_id) {
          console.log('[Auth] User is STUDENT');
          setUserRole('authorizer');
        } else if (responsibleId && userData.id === responsibleId) {
          console.log('[Auth] User is RESPONSIBLE');
          setUserRole('authorizer');
        } else {
          console.log('[Auth] User is CREATOR');
          setUserRole('creator');
        }
        
        console.log('[Auth] User role determined:', userRole);
        console.log('[Auth] ==============================');
      } catch (error) {
        console.error('Erro ao verificar papel do usuário:', error);
      } finally {
        setLoading(false);
      }
    };

    checkUserRole();
  }, [paeeId]);

  // Revalidar paeeData a cada 5 segundos quando for 'authorizer' e status pending
  useEffect(() => {
    if (userRole !== 'authorizer') return;
    if (!paeeData || paeeData.authorization_status !== 'pending') return;
    
    const interval = setInterval(() => {
      console.log('[Module2] Auto-refreshing PAEE data...');
      refreshPaeeData();
    }, 5000);
    
    return () => clearInterval(interval);
  }, [userRole, paeeData?.authorization_status]);

  // FASE 3: Função para recarregar paeeData após negar/autorizar
  const refreshPaeeData = async () => {
    try {
      const { data: updatedData } = await supabase
        .from('paees')
        .select(`
          created_by,
          student_id,
          authorization_status,
          requires_reauthorization,
          student:users!paees_student_id_fkey(id, responsible_id, name, birth_date)
        `)
        .eq('id', paeeId)
        .single();
      
      if (updatedData) {
        console.log('[Auth] PAEE data refreshed:', updatedData);
        setPaeeData(updatedData);
      }
    } catch (error) {
      console.error('[Auth] Erro ao recarregar PAEE data:', error);
    }
  };

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const { data: paeeData, error } = await supabase
          .from('paees')
          .select(`
            student:users!paees_student_id_fkey(
              id,
              name,
              identifier,
              birth_date,
              responsible_id
            )
          `)
          .eq('id', paeeId)
          .single();

        if (error) throw error;

        const student = paeeData.student as any;
        const age = calculateAge(student?.birth_date);
        const isMinor = age < 18;

        // Se for menor e tiver responsável, buscar os dados do responsável
        if (isMinor && student?.responsible_id) {
          const { data: responsibleData } = await supabase
            .from('users')
            .select('id, name, identifier, email, birth_date')
            .eq('id', student.responsible_id)
            .single();

          if (responsibleData) {
            student.responsible = responsibleData;
          }
        }

        setStudentData(student);

        // Preencher formulário com dados existentes
        if (data) {
          const responsibleName = student?.responsible?.name || '';
          form.reset({
            ...data,
            nome_autorizador: data.nome_autorizador || responsibleName
          });
        }
      } catch (error: any) {
        toast({
          variant: "destructive",
          title: "Erro ao carregar dados",
          description: error.message,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, [paeeId]);

  // FASE 4 & 5: Debounced auto-save com melhorias
  const debouncedSave = useCallback(
    (() => {
      let timeoutId: NodeJS.Timeout;
      return (value: any) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          // Não salvar se for página de autorização standalone
          if (window.location.pathname.includes('/paee-authorization/')) {
            return;
          }
          onSave(value, false);
        }, 1000);
      };
    })(),
    [onSave]
  );

  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      // Ignorar mudanças durante autorização
      if (form.getValues('autoriza_avaliacao') === 'sim') {
        return;
      }
      debouncedSave(value);
    });
    return () => {
      subscription.unsubscribe();
    };
  }, [form, debouncedSave]);

  // Auto-preencher nome e data ao selecionar "Sim"
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === 'autoriza_avaliacao' && value.autoriza_avaliacao === 'sim') {
        const isMinor = currentAge !== null && currentAge < 18;
        const autoFillName = isMinor 
          ? (studentData?.responsible?.name || '')
          : (studentData?.name || '');
        
        // Auto-preencher nome apenas se estiver vazio
        if (!form.getValues('nome_autorizador')) {
          form.setValue('nome_autorizador', autoFillName);
        }
        
        // Auto-preencher data com a data atual no timezone brasileiro
        if (!form.getValues('data_autorizacao')) {
          form.setValue('data_autorizacao', getCurrentDateBR());
        }
      }
    });
    return () => subscription.unsubscribe();
  }, [form, currentAge, studentData]);

  const formatCPF = (cpf: string): string => {
    const cleaned = cpf.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{3})(\d{2})$/);
    if (match) {
      return `${match[1]}.${match[2]}.${match[3]}-${match[4]}`;
    }
    return cpf;
  };

  // Verificar se já existe uma resposta recente (últimas 24h)
  const hasRecentResponse = useCallback(() => {
    if (history.length === 0) return false;
    
    const lastResponse = history[0];
    const lastResponseDate = new Date(lastResponse.authorization_date);
    const hoursSinceLastResponse = (Date.now() - lastResponseDate.getTime()) / (1000 * 60 * 60);
    
    // Se última resposta foi há menos de 24h, bloquear
    return hoursSinceLastResponse < 24;
  }, [history]);

  const handleConfirmAuthorization = async () => {
    // ✅ VALIDAÇÃO: Impedir resposta duplicada
    if (hasRecentResponse()) {
      toast({
        variant: "destructive",
        title: "Resposta recente detectada",
        description: "Você já respondeu esta solicitação nas últimas 24 horas. Aguarde uma nova solicitação.",
      });
      return;
    }

    console.log('[Auth] ===== AUTHORIZATION ATTEMPT =====');
    console.log('[Auth] Iniciando autorização...');
    const formValues = form.getValues();
    console.log('[Auth] Form values:', formValues);
    const isMinor = currentAge !== null && currentAge < 18;
    console.log('[Auth] Is Minor:', isMinor);
    console.log('[Auth] Current age:', currentAge);
    console.log('[Auth] User role:', userRole);
    console.log('[Auth] Form valid:', form.formState.isValid);
    console.log('[Auth] ===================================');
    
    // Validações
    if (!formValues.autoriza_avaliacao || formValues.autoriza_avaliacao !== 'sim') {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "É necessário autorizar a avaliação",
      });
      return;
    }

    if (!formValues.nome_autorizador?.trim()) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Nome do autorizador é obrigatório",
      });
      return;
    }

    if (!formValues.cpf_autorizador || !validateCPF(formValues.cpf_autorizador)) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "CPF inválido",
      });
      return;
    }

    if (!formValues.assinatura?.trim()) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Assinatura digital é obrigatória",
      });
      return;
    }

    // Validar data de autorização
    if (!formValues.data_autorizacao) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Data de autorização é obrigatória",
      });
      return;
    }

    if (!isValidAuthorizationDate(formValues.data_autorizacao)) {
      toast({
        variant: "destructive",
        title: "Data inválida",
        description: "A data não pode ser futura",
      });
      return;
    }

    // Verificar similaridade da assinatura
    const nameLower = formValues.nome_autorizador.toLowerCase().trim();
    const signatureLower = formValues.assinatura.toLowerCase().trim();
    const similarity = nameLower.includes(signatureLower) || signatureLower.includes(nameLower);
    
    if (!similarity && nameLower !== signatureLower) {
      toast({
        variant: "destructive",
        title: "Assinatura inválida",
        description: "A assinatura deve ser similar ao nome do autorizador",
      });
      return;
    }

    const authorizerType = isMinor ? 'responsible' : 'student';

    try {
      // Adicionar autorização ao histórico
      const success = await addAuthorization({
        authorized: true,
        notes: formValues.notes || undefined,
        authorizer_type: authorizerType,
      });

      if (success) {
        // Marcar módulo como completo
        const { error: moduleError } = await supabase
          .from('paee_modules')
          .upsert({
            paee_id: paeeId,
            module_number: 2,
            module_data: formValues,
            completed: true,
          }, {
            onConflict: 'paee_id,module_number'
          });

        if (moduleError) {
          console.error('Erro ao marcar módulo como completo:', moduleError);
          throw moduleError;
        }

        console.log('[Auth] ✅ Authorization added successfully');

        onSave(formValues, true);

        // Invalidar queries IMEDIATAMENTE e aguardar
        await queryClient.invalidateQueries({ queryKey: ['notifications'] });
        await queryClient.invalidateQueries({ queryKey: ['paees'] });
        await queryClient.invalidateQueries({ queryKey: ['pending-authorizations'] });
        await queryClient.invalidateQueries({ queryKey: ['deadline-alerts'] });
        await queryClient.invalidateQueries({ queryKey: ['paee-module-2-changes'] });
        
        console.log('[Auth] ✅ Queries invalidated');
        
        // Delay maior para garantir refetch
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Atualizar paeeData local
        await refreshPaeeData();
        
        console.log('[Auth] ✅ Local data refreshed');

        toast({
          title: "Autorização confirmada",
          description: "Redirecionando para o dashboard...",
          duration: 3000
        });

        // Delay antes de redirecionar
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Se estiver na página standalone, redirecionar
        if (window.location.pathname.includes('/paee-authorization/')) {
          navigate('/dashboard');
        } else {
          window.location.reload();
        }
      }
    } catch (error: any) {
      console.error('[Auth] Erro detalhado:', error);
      toast({
        variant: "destructive",
        title: "Erro ao autorizar",
        description: error.message || 'Erro desconhecido'
      });
    }
  };

  const handleDenyAuthorization = async () => {
    // ✅ VALIDAÇÃO: Impedir resposta duplicada
    if (hasRecentResponse()) {
      toast({
        variant: "destructive",
        title: "Resposta recente detectada",
        description: "Você já respondeu esta solicitação nas últimas 24 horas. Aguarde uma nova solicitação.",
      });
      return;
    }

    try {
      console.log('[Auth] ================================');
      console.log('[Auth] Denying authorization...');
      console.log('[Auth] User role:', userRole);
      console.log('[Auth] PAEE status before:', paeeData?.authorization_status);
      
      if (userRole !== 'authorizer') {
        toast({
          variant: "destructive",
          title: "Ação não permitida",
          description: "Apenas o estudante ou responsável pode realizar esta ação."
        });
        console.log('[Auth] ================================');
        return;
      }

      const formValues = form.getValues();
      const isMinor = currentAge !== null && currentAge < 18;
      const authorizerType = isMinor ? 'responsible' : 'student';

      const success = await addAuthorization({
        authorized: false,
        notes: formValues.notes || "Autorização negada pelo estudante/responsável",
        authorizer_type: authorizerType,
      });

      if (success) {
        console.log('[Auth] ✅ Authorization denied successfully');
        
        // Invalidar queries IMEDIATAMENTE e aguardar
        await queryClient.invalidateQueries({ queryKey: ['notifications'] });
        await queryClient.invalidateQueries({ queryKey: ['paees'] });
        await queryClient.invalidateQueries({ queryKey: ['pending-authorizations'] });
        await queryClient.invalidateQueries({ queryKey: ['deadline-alerts'] });
        
        console.log('[Auth] ✅ Queries invalidated');
        
        // Delay maior para garantir refetch
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Atualizar paeeData local
        await refreshPaeeData();
        
        console.log('[Auth] ✅ Local data refreshed');

        // Resetar formulário
        form.setValue('autoriza_avaliacao', '');
        form.setValue('notes', '');

        toast({
          title: "Negação registrada",
          description: "Redirecionando para o dashboard...",
          duration: 3000
        });

        console.log('[Auth] ================================');

        // Delay antes de redirecionar
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Redirecionar para dashboard
        if (window.location.pathname.includes('/paee-authorization/')) {
          navigate('/dashboard');
        } else {
          window.location.reload();
        }
      }
    } catch (error: any) {
      console.error('[Auth] Erro ao negar autorização:', error);
      toast({
        variant: "destructive",
        title: "Erro ao registrar negação",
        description: error.message
      });
    }
  };

  const handleConfirmPreviousAuthorization = async () => {
    if (history.length === 0) return;

    const lastAuth = history[0];
    await addAuthorization({
      authorized: true,
      notes: `Confirmação da autorização anterior dada aos ${lastAuth.authorizer_age_at_time} anos`,
      authorizer_type: 'student',
    });
  };

  const handleNewDecision = () => {
    // Resetar form para nova decisão
    form.reset({
      autoriza_avaliacao: '',
      nome_autorizador: studentData?.name || '',
      cpf_autorizador: '',
      grau_parentesco: '',
      data_autorizacao: getCurrentDateBR(),
      assinatura: '',
      notes: ''
    });
  };

  if (loading || historyLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  const isMinor = currentAge !== null && currentAge < 18;
  const hasNoResponsible = isMinor && !studentData?.responsible_id;
  const currentAuthorization = history.find(h => h.authorized);
  const { recentlyBecameAdult } = checkMajorityTransition();

  return (
    <div className="space-y-6">
      {/* Informações do estudante */}
      <Card className="p-4 bg-muted/50">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="font-semibold">Estudante: {studentData?.name}</h3>
            <p className="text-sm text-muted-foreground">Matrícula: {studentData?.identifier}</p>
          </div>
          {currentAge !== null && (
            <Badge variant={isMinor ? "secondary" : "default"}>
              {currentAge} anos {isMinor ? '(Menor de idade)' : '(Maior de idade)'}
            </Badge>
          )}
        </div>
      </Card>

      {/* Alert de estudante menor sem responsável */}
      {hasNoResponsible && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Atenção!</strong> Este estudante é menor de 18 anos e não possui responsável cadastrado.
            É necessário vincular um responsável antes de prosseguir com a autorização.
          </AlertDescription>
        </Alert>
      )}

      {/* Alert de reavaliação necessária */}
      {requiresReauth && recentlyBecameAdult && history.length > 0 && (
        <ReauthorizationAlert
          lastAuthAge={history[0].authorizer_age_at_time}
          currentAge={currentAge!}
          onConfirmPrevious={handleConfirmPreviousAuthorization}
          onNewDecision={handleNewDecision}
        />
      )}

      {/* Histórico de Autorizações */}
      {history.length > 0 && (
        <>
          <AuthorizationTimeline history={history} currentAge={currentAge} />
          <Separator />
        </>
      )}

      {/* Interface diferente para creator vs authorizer */}
      {userRole === 'creator' && (
        <>
          {/* FASE 5: Caso 1 - DRAFT: Precisa solicitar autorização pela primeira vez */}
          {paeeData?.authorization_status === 'draft' && (
            <Alert className="border-blue-200 bg-blue-50">
              <InfoIcon className="h-4 w-4 text-blue-600" />
              <AlertDescription>
                <strong>Pronto para solicitar autorização?</strong>
                <br />
                Após clicar no botão abaixo, {isMinor ? 'o responsável' : 'o estudante'} receberá 
                uma notificação para autorizar o PAEE.
                <Button 
                  className="mt-3 w-full"
                  onClick={async () => {
                    try {
                      // Atualizar status para pending
                      const { error: updateError } = await supabase
                        .from('paees')
                        .update({
                          authorization_status: 'pending',
                          last_authorization_change: new Date().toISOString()
                        })
                        .eq('id', paeeId);
                      
                      if (updateError) throw updateError;
                      
                      // FASE 2: O trigger notify_authorization_required cria as notificações automaticamente
                      // Não é necessário criar manualmente
                      
                      queryClient.invalidateQueries({ queryKey: ['notifications'] });
                      queryClient.invalidateQueries({ queryKey: ['paees'] });
                      queryClient.invalidateQueries({ queryKey: ['pending-authorizations'] });
                      
                      await refreshPaeeData();
                      
                      toast({
                        title: 'Solicitação enviada',
                        description: 'A autorização foi solicitada com sucesso.'
                      });
                    } catch (error: any) {
                      console.error('[Auth] Erro ao solicitar:', error);
                      toast({
                        variant: "destructive",
                        title: 'Erro',
                        description: error.message
                      });
                    }
                  }}
                >
                  Solicitar Autorização
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {/* FASE 5: Caso 2 - PENDING: Aguardando resposta */}
          {paeeData?.authorization_status === 'pending' && (
            <Alert className="border-amber-200 bg-amber-50">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription>
                <strong>Aguardando autorização...</strong>
                <br />
                {isMinor 
                  ? 'O responsável do estudante foi notificado e está analisando a solicitação.'
                  : 'O estudante foi notificado e está analisando a solicitação.'}
                <br />
                <span className="text-xs text-muted-foreground mt-2 block">
                  Você será notificado assim que houver uma resposta.
                </span>
                
                {/* ✅ FASE 2: Botão de cancelar solicitação */}
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-3 w-full"
                  onClick={async () => {
                    try {
                      console.log('[Auth] Cancelando solicitação...');
                      
                      // Deletar notificações antigas
                      await deleteAuthorizationNotifications(paeeId);
                      
                      // Voltar para draft
                      const { error } = await supabase
                        .from('paees')
                        .update({
                          authorization_status: 'draft',
                          last_authorization_change: new Date().toISOString()
                        })
                        .eq('id', paeeId);
                      
                      if (error) throw error;
                      
                      // Invalidar queries
                      queryClient.invalidateQueries({ queryKey: ['notifications'] });
                      queryClient.invalidateQueries({ queryKey: ['paees'] });
                      queryClient.invalidateQueries({ queryKey: ['pending-authorizations'] });
                      
                      await refreshPaeeData();
                      
                      toast({
                        title: 'Solicitação cancelada',
                        description: 'Você pode solicitar novamente quando quiser.'
                      });
                    } catch (error: any) {
                      console.error('[Auth] Erro ao cancelar:', error);
                      toast({
                        variant: "destructive",
                        title: 'Erro',
                        description: error.message
                      });
                    }
                  }}
                >
                  Cancelar Solicitação
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {/* FASE 5: Caso 3 - DENIED: Pode solicitar novamente */}
          {paeeData?.authorization_status === 'denied' && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Autorização Negada</strong>
                <br />
                A solicitação foi negada. Você pode tentar novamente.
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-2 w-full"
                  onClick={async () => {
                    try {
                      // Deletar notificações antigas antes de criar nova
                      await deleteAuthorizationNotifications(paeeId);

                      await supabase
                        .from('paees')
                        .update({
                          authorization_status: 'pending',
                          requires_reauthorization: false,
                          last_authorization_change: new Date().toISOString()
                        })
                        .eq('id', paeeId);
                      
                      // Criar nova notificação
                      const isMinorStudent = calculateAge(studentData?.birth_date) < 18;
                      const targetUserId = isMinorStudent ? studentData?.responsible_id : studentData?.id;
                      
                      if (targetUserId) {
                        await supabase.from('notifications').insert({
                          user_id: targetUserId,
                          type: 'authorization_required',
                          title: 'Nova Solicitação de Autorização PAEE',
                          message: `Você tem uma nova solicitação de autorização para ${studentData?.name}`,
                          document_type: 'paee',
                          document_id: paeeId
                        });
                      }
                      
                      queryClient.invalidateQueries({ queryKey: ['notifications'] });
                      queryClient.invalidateQueries({ queryKey: ['paees'] });
                      queryClient.invalidateQueries({ queryKey: ['pending-authorizations'] });
                      
                      await refreshPaeeData();
                      
                      toast({
                        title: 'Solicitação reenviada',
                        description: 'A autorização foi solicitada novamente.'
                      });
                    } catch (error: any) {
                      console.error('[Auth] Erro ao re-solicitar:', error);
                      toast({
                        variant: "destructive",
                        title: 'Erro ao solicitar novamente',
                        description: error.message
                      });
                    }
                  }}
                >
                  Solicitar Autorização Novamente
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {/* FASE 5: Caso 4 - AUTHORIZED: Sucesso! */}
          {paeeData?.authorization_status === 'authorized' && (
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription>
                <strong>Autorização Concedida!</strong>
                <br />
                O PAEE foi autorizado. Você pode continuar preenchendo os outros módulos.
              </AlertDescription>
            </Alert>
          )}
        </>
      )}

      {/* Formulário de Nova Autorização - APENAS PARA AUTHORIZER */}
      {userRole === 'authorizer' && !hasNoResponsible && (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-2">
              {history.length > 0 ? 'Nova Autorização' : 'Autorização de Avaliação'}
            </h3>
            <p className="text-sm text-muted-foreground">
              {isMinor 
                ? 'Como o estudante é menor de 18 anos, a autorização deve ser dada pelo responsável legal.'
                : 'Como maior de idade, o próprio estudante pode autorizar a avaliação.'
              }
            </p>
          </div>

          <Form {...form}>
            <div className="space-y-4">
              {/* Alert informativo */}
              <Alert>
                <InfoIcon className="h-4 w-4" />
                <AlertDescription className="text-sm">
                  {isMinor ? (
                    <>
                      <strong>Autorização do Responsável:</strong> É necessária a autorização do responsável legal 
                      para dar continuidade à elaboração do Plano de Atendimento Educacional Especializado (PAEE).
                    </>
                  ) : (
                    <>
                      <strong>Autorização do Estudante:</strong> Como você é maior de idade, pode autorizar 
                      pessoalmente a elaboração do seu Plano de Atendimento Educacional Especializado (PAEE).
                    </>
                  )}
                </AlertDescription>
              </Alert>

              {/* Pergunta de autorização */}
              <FormField
                control={form.control}
                name="autoriza_avaliacao"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-semibold">
                      {isMinor 
                        ? 'O responsável autoriza a avaliação e elaboração do PAEE?' 
                        : 'Você autoriza a avaliação e elaboração do PAEE?'
                      }
                    </FormLabel>
                    <FormControl>
                      <RadioGroup
                        value={field.value}
                        onValueChange={field.onChange}
                        className="flex flex-col space-y-2"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="autoriza-sim" />
                          <Label htmlFor="autoriza-sim" className="cursor-pointer">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="autoriza-nao" />
                          <Label htmlFor="autoriza-nao" className="cursor-pointer">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                  </FormItem>
                )}
              />

              {/* Se negou a autorização */}
              {form.watch('autoriza_avaliacao') === 'nao' && (
                <>
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Autorização negada.</strong> Esta decisão será registrada, mas você poderá 
                      reavaliar e autorizar o PAEE posteriormente.
                    </AlertDescription>
                  </Alert>

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Observações (opcional)</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Motivo da negação..." />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <Button
                    type="button"
                    variant="destructive"
                    disabled={hasRecentResponse()}
                    onClick={() => {
                      const formValues = form.getValues();
                      setPendingDecision({
                        type: 'deny',
                        notes: formValues.notes || "Autorização negada pelo estudante/responsável"
                      });
                    }}
                    className="w-full"
                  >
                    <XCircle className="mr-2 h-4 w-4" />
                    Preparar Negação
                  </Button>

                  <Alert className="mt-2">
                    <InfoIcon className="h-4 w-4" />
                    <AlertDescription className="text-xs">
                      Sua negação será registrada, mas você pode mudar de ideia a qualquer momento voltando a esta página.
                    </AlertDescription>
                  </Alert>
                </>
              )}

              {/* Se autorizou */}
              {form.watch('autoriza_avaliacao') === 'sim' && (
                <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
                  <h4 className="font-semibold">Dados do Autorizador</h4>

                  <FormField
                    control={form.control}
                    name="nome_autorizador"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome Completo *</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Nome completo" />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="cpf_autorizador"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>CPF *</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="000.000.000-00"
                            maxLength={14}
                            onChange={(e) => {
                              const formatted = formatCPF(e.target.value);
                              field.onChange(formatted);
                            }}
                          />
                        </FormControl>
                        {field.value && !validateCPF(field.value) && (
                          <p className="text-sm text-destructive">CPF inválido</p>
                        )}
                      </FormItem>
                    )}
                  />

                  {isMinor && (
                    <FormField
                      control={form.control}
                      name="grau_parentesco"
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
                              <SelectItem value="pai">Pai</SelectItem>
                              <SelectItem value="mae">Mãe</SelectItem>
                              <SelectItem value="avo">Avô/Avó</SelectItem>
                              <SelectItem value="tio">Tio/Tia</SelectItem>
                              <SelectItem value="tutor">Tutor Legal</SelectItem>
                              <SelectItem value="outro">Outro</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />
                  )}

                  <FormField
                    control={form.control}
                    name="data_autorizacao"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Data da Autorização *</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="assinatura"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Assinatura Digital *</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Digite seu nome completo como assinatura"
                          />
                        </FormControl>
                        <p className="text-xs text-muted-foreground">
                          Digite seu nome completo como forma de assinatura digital
                        </p>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Observações (opcional)</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Observações adicionais..." />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <Button
                    type="button"
                    disabled={hasRecentResponse()}
                    onClick={() => {
                      const formValues = form.getValues();
                      setPendingDecision({
                        type: 'authorize',
                        notes: formValues.notes
                      });
                    }}
                    className="w-full"
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Preparar Autorização
                  </Button>
                </div>
              )}

              {/* Informação sobre salvamento automático */}
              <Alert>
                <InfoIcon className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  As informações são salvas automaticamente conforme você preenche.
                </AlertDescription>
              </Alert>
            </div>
          </Form>
        </div>
      )}

      {/* Dialog de confirmação */}
      {pendingDecision && (
        <AlertDialog open={!!pendingDecision} onOpenChange={() => setPendingDecision(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {pendingDecision.type === 'authorize' ? 'Confirmar Autorização' : 'Confirmar Negação'}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {pendingDecision.type === 'authorize' 
                  ? 'Você está prestes a AUTORIZAR o acesso ao PAEE. Esta ação será registrada no histórico e não poderá ser desfeita nas próximas 24 horas.'
                  : 'Você está prestes a NEGAR o acesso ao PAEE. Esta ação será registrada no histórico e não poderá ser desfeita nas próximas 24 horas.'
                }
                {pendingDecision.notes && (
                  <div className="mt-3 p-2 bg-muted rounded">
                    <p className="text-sm font-medium">Observações:</p>
                    <p className="text-sm">{pendingDecision.notes}</p>
                  </div>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setPendingDecision(null)}>
                Cancelar
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={async () => {
                  if (pendingDecision.type === 'authorize') {
                    await handleConfirmAuthorization();
                  } else {
                    await handleDenyAuthorization();
                  }
                  setPendingDecision(null);
                }}
              >
                {pendingDecision.type === 'authorize' ? 'Confirmar Autorização' : 'Confirmar Negação'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
};
