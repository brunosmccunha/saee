import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon, ShieldAlert, CheckCircle, XCircle } from 'lucide-react';
import { Module6Form } from '@/components/peis/modules/paee/Module6Form';
import { usePAEEData } from '@/hooks/usePAEEData';
import { useAuthorizationData } from '@/hooks/useAuthorizationData';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const PAEEAuthorization: React.FC = () => {
  const { paee_id } = useParams<{ paee_id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { paeeData, loading: paeeLoading, error: paeeError } = usePAEEData(paee_id!);
  const { data: authData, loading: authLoading } = useAuthorizationData(paee_id);
  const [authStatus, setAuthStatus] = useState<string | null>(null);

  useEffect(() => {
    const checkAuthorizationStatus = async () => {
      if (!paee_id) return;
      
      try {
        const { data, error } = await supabase
          .from('paees')
          .select('authorization_status')
          .eq('id', paee_id)
          .maybeSingle();

        if (error) {
          console.error('Erro ao verificar status:', error);
          return;
        }

        setAuthStatus(data?.authorization_status || 'pending');
      } catch (err) {
        console.error('Erro:', err);
      }
    };

    checkAuthorizationStatus();
  }, [paee_id]);

  // Determinar o status real baseado no histórico
  const getRealStatus = () => {
    console.log('🔍 getRealStatus Debug:', {
      authData,
      authDataAuthorized: authData?.authorized,
      authDataRequestStatus: authData?.requestStatus,
      authStatus,
      hasAuthData: !!authData,
      authorizedIsNull: authData?.authorized === null,
      authorizedIsUndefined: authData?.authorized === undefined,
    });

    // Se não temos dados de autorização ainda, mostrar pending
    if (!authData) {
      console.log('✅ Status: pending (sem authData)');
      return authStatus || 'pending';
    }

    // Prioridade 1: Verificar se há histórico de autorização confirmada
    if (authData.authorized === true) {
      console.log('✅ Status: authorized (histórico confirmado)');
      return 'authorized';
    }
    
    // Prioridade 2: Verificar se há histórico de negação
    if (authData.authorized === false) {
      console.log('✅ Status: denied (histórico negado)');
      return 'denied';
    }
    
    // Prioridade 3: Verificar status da solicitação ativa
    if (authData.requestStatus === 'authorization_draft') {
      console.log('✅ Status: authorization_draft (rascunho)');
      return 'authorization_draft';
    }
    
    if (authData.requestStatus === 'pending_authorization') {
      console.log('✅ Status: pending_authorization (aguardando)');
      return 'pending_authorization';
    }
    
    if (authData.requestStatus === 'cancelled_by_admin') {
      console.log('✅ Status: pending_authorization (cancelada pelo admin)');
      return 'pending_authorization';
    }
    
    // Fallback para o status da tabela paees
    console.log('✅ Status: fallback (usando authStatus)', authStatus);
    return authStatus || 'pending';
  };

  const realStatus = getRealStatus();

  const handleSaveAuthorization = async (data: any) => {
    try {
      const { error } = await supabase
        .from('paee_modules')
        .upsert({
          paee_id: paee_id,
          module_number: 6,
          module_data: data,
          completed: authStatus === 'authorized'
        }, {
          onConflict: 'paee_id,module_number'
        });

      if (error) throw error;

      toast({
        title: 'Dados salvos',
        description: 'Suas informações foram salvas com sucesso.'
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao salvar autorização',
        description: error.message
      });
    }
  };

  if (paeeLoading || authLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Carregando...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (paeeError || !paeeData) {
    return (
      <MainLayout>
        <Alert variant="destructive">
          <ShieldAlert className="h-4 w-4" />
          <AlertDescription>
            {paeeError || 'PAEE não encontrado'}
          </AlertDescription>
        </Alert>
      </MainLayout>
    );
  }

  if (realStatus === 'authorized') {
    return (
      <MainLayout>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-6 w-6 text-green-600" />
              <CardTitle>Autorização já concedida</CardTitle>
            </div>
            <CardDescription>
              Este PAEE foi autorizado em {authData?.authorizationDate ? format(new Date(authData.authorizationDate), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR }) : 'data não disponível'}
              {authData?.authorizerName && ` por ${authData.authorizerName}`}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {authData?.notes && (
              <Alert>
                <InfoIcon className="h-4 w-4" />
                <AlertDescription>
                  <strong>Observações:</strong> {authData.notes}
                </AlertDescription>
              </Alert>
            )}
            <Button onClick={() => navigate('/dashboard')}>
              Voltar ao Dashboard
            </Button>
          </CardContent>
        </Card>
      </MainLayout>
    );
  }

  if (realStatus === 'pending_authorization' || realStatus === 'authorization_draft') {
    return (
      <MainLayout>
        <div className="space-y-4 sm:space-y-6 py-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Autorização PAEE/PEI</h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Estudante: {paeeData.student_name} | Grupo: {paeeData.group_name}
            </p>
          </div>

          {realStatus === 'authorization_draft' ? (
            <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
              <InfoIcon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <AlertDescription>
                Sua resposta foi enviada e está aguardando confirmação do administrador. 
                Você pode revisar ou modificar sua decisão através do formulário abaixo.
              </AlertDescription>
            </Alert>
          ) : (
            <Alert className="border-amber-200 bg-amber-50 dark:bg-amber-950 dark:border-amber-800">
              <InfoIcon className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <AlertDescription>
                A solicitação foi cancelada. Você pode enviar uma nova resposta usando o formulário abaixo.
              </AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Módulo 6 - Autorização para Criação do PEI</CardTitle>
              <CardDescription>
                {realStatus === 'authorization_draft' 
                  ? 'Revise ou modifique sua resposta antes da confirmação final'
                  : 'Complete o formulário para enviar sua decisão de autorização'
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Module6Form 
                data={{}}
                onSave={handleSaveAuthorization}
                paeeId={paee_id!}
              />
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  if (realStatus === 'denied') {
    return (
      <MainLayout>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <XCircle className="h-6 w-6 text-destructive" />
              <CardTitle>Autorização Negada</CardTitle>
            </div>
            <CardDescription>
              A autorização deste PAEE foi negada em {authData?.authorizationDate ? format(new Date(authData.authorizationDate), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR }) : 'data não disponível'}
              {authData?.authorizerName && ` por ${authData.authorizerName}`}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Última decisão:</strong> Autorização negada
                {authData?.notes && (
                  <div className="mt-2">
                    <strong>Observações:</strong> {authData.notes}
                  </div>
                )}
              </AlertDescription>
            </Alert>

            {authData?.refusalDeclarationData && (
              <Alert>
                <InfoIcon className="h-4 w-4" />
                <AlertDescription>
                  <strong>Declaração de Recusa registrada no sistema</strong>
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Button 
                onClick={async () => {
                  try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) throw new Error('Usuário não autenticado');

                    const response = await supabase.functions.invoke('reforward-authorization', {
                      body: { paeeId: paee_id }
                    });

                    if (response.error) throw response.error;

                    toast({
                      title: 'Solicitação reenviada',
                      description: 'Uma nova solicitação de autorização foi enviada.'
                    });

                    // Recarregar página
                    window.location.reload();
                  } catch (error: any) {
                    toast({
                      variant: 'destructive',
                      title: 'Erro ao reenviar solicitação',
                      description: error.message
                    });
                  }
                }}
                className="w-full"
              >
                Reencaminhar Nova Solicitação de Autorização
              </Button>

              <Button 
                variant="outline" 
                onClick={() => navigate('/dashboard')}
                className="w-full"
              >
                Voltar ao Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-4 sm:space-y-6 py-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Autorização PAEE/PEI</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Estudante: {paeeData.student_name} | Grupo: {paeeData.group_name}
          </p>
        </div>

        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Você precisa autorizar a avaliação e criação do PAEE/PEI para este estudante.
            Leia atentamente e registre sua decisão abaixo.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle>Módulo 6 - Autorização para Criação do PEI</CardTitle>
            <CardDescription>
              Complete o formulário abaixo para autorizar ou negar a criação do PEI
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Module6Form 
              data={{}}
              onSave={handleSaveAuthorization}
              paeeId={paee_id!}
            />
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
};

export default PAEEAuthorization;
