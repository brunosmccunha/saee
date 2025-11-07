import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStudentAuthorization } from '@/hooks/useStudentAuthorization';
import { supabase } from '@/integrations/supabase/client';

export const AuthorizationAlertCard: React.FC = () => {
  const navigate = useNavigate();
  const [studentId, setStudentId] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchCurrentStudent = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('users')
        .select('id, type')
        .eq('email', user.email)
        .single();

      if (data && (data.type === 'Estudante' || data.type === 'Responsável')) {
        setStudentId(data.id);
      }
    };

    fetchCurrentStudent();
  }, []);

  const { pendingAuthorizations, loading } = useStudentAuthorization(studentId || undefined);
  
  // NOVO: Filtrar apenas autorizações de PAEEs que ainda existem
  const [validAuthorizations, setValidAuthorizations] = React.useState<any[]>([]);

  React.useEffect(() => {
    const validateAuthorizations = async () => {
      if (!pendingAuthorizations || pendingAuthorizations.length === 0) {
        setValidAuthorizations([]);
        return;
      }
      
      // Verificar se os PAEEs ainda existem E se estão com status correto
      const paeeIds = pendingAuthorizations.map(p => p.id);
      const { data: existingPaees } = await supabase
        .from('paees')
        .select('id, authorization_status')
        .in('id', paeeIds)
        .in('authorization_status', ['pending', 'reauth_required']); // ✅ FASE 4: Filtrar apenas pending/reauth_required
      
      const existingIds = new Set(existingPaees?.map(p => p.id) || []);
      
      // Filtrar apenas autorizações de PAEEs existentes
      const valid = pendingAuthorizations.filter(p => existingIds.has(p.id));
      
      console.log('[AuthCard] PAEEs válidos:', valid.length, 'de', pendingAuthorizations.length);
      setValidAuthorizations(valid);
    };
    
    validateAuthorizations();
  }, [pendingAuthorizations]);

  // Se não houver autorizações válidas ou ainda estiver carregando, não mostrar nada
  if (loading || !studentId || validAuthorizations.length === 0) {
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
            </div>
            <Button
              size="sm"
              onClick={() => navigate(`/paee-authorization/${paee.id}`)}
            >
              Autorizar
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
