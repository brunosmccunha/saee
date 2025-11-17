import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStudentAuthorization } from '@/hooks/useStudentAuthorization';
import { useCurrentUserProfile } from '@/hooks/useCurrentUserProfile';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const AuthorizationAlertCard: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { profileData } = useCurrentUserProfile();
  
  const { pendingAuthorizations, loading, refresh } = useStudentAuthorization(undefined);

  console.log('[AuthCard] 🔍 Diagnóstico:', {
    profileData_type: profileData?.type,
    profileData_email: profileData?.email,
    pendingAuthorizations_count: pendingAuthorizations?.length,
    loading,
  });
  
  // Estabilizar validação com useMemo para evitar loop infinito
  const validAuthorizations = React.useMemo(() => {
    if (!pendingAuthorizations || pendingAuthorizations.length === 0) {
      return [];
    }
    
    console.log('[AuthCard] ✅ Validando autorizações:', {
      count: pendingAuthorizations.length,
      authorizations: pendingAuthorizations.map(p => ({
        id: p.id,
        student_name: p.student?.name,
        status: p.authorization_status,
        requires_reauth: p.requires_reauthorization
      }))
    });
    return pendingAuthorizations;
  }, [pendingAuthorizations]);

  // Usar useRef para estabilizar a função refresh e evitar re-renders
  const refreshRef = React.useRef(refresh);
  refreshRef.current = refresh;

  // Revalidar automaticamente a cada 30 segundos quando há autorizações
  React.useEffect(() => {
    if (validAuthorizations.length === 0) return;
    
    const interval = setInterval(() => {
      console.log('[AuthCard] Revalidando autorizações a cada 30s...');
      refreshRef.current();
    }, 30000); // 30 segundos
    
    return () => clearInterval(interval);
  }, [validAuthorizations.length]); // Só re-run se a quantidade mudar

  // Não mostrar para usuários que não são Responsável ou Estudante
  if (profileData && profileData.type !== 'Responsável' && profileData.type !== 'Estudante') {
    console.log('[AuthCard] ❌ Usuário não é Responsável/Estudante, ocultando card');
    return null;
  }

  // Se não houver autorizações válidas ou ainda estiver carregando, não mostrar nada
  if (loading || validAuthorizations.length === 0) {
    console.log('[AuthCard] ⏸️ Ocultando card:', { loading, count: validAuthorizations.length });
    return null;
  }

  return (
    <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950 dark:border-amber-800">
      <CardHeader>
        <div className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          <CardTitle>Autorização Pendente</CardTitle>
        </div>
        <CardDescription>
          Você tem {validAuthorizations.length} {validAuthorizations.length === 1 ? 'autorização pendente' : 'autorizações pendentes'} para PAEE
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {validAuthorizations.map((paee) => (
          <div key={paee.id} className="flex items-center justify-between p-3 bg-background rounded-lg border">
            <div>
              <p className="font-medium">{paee.student?.name}</p>
              <p className="text-sm text-muted-foreground">{paee.group?.name}</p>
              {paee.requires_reauthorization && (
                <Badge variant="outline" className="mt-1">
                  <CheckCircle className="mr-1 h-3 w-3" />
                  Reautorização necessária
                </Badge>
              )}
              {paee.authorization_status === 'authorization_draft' && (
                <Badge variant="outline" className="mt-1 border-blue-300 text-blue-700">
                  <AlertCircle className="mr-1 h-3 w-3" />
                  Aguardando confirmação
                </Badge>
              )}
            </div>
            <Button
              size="sm"
              onClick={() => navigate(`/paee-authorization/${paee.id}`)}
            >
              {paee.authorization_status === 'authorization_draft' ? 'Revisar' : 'Autorizar'}
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
