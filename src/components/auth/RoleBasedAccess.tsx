import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ShieldAlert } from 'lucide-react';

interface RoleBasedAccessProps {
  children: React.ReactNode;
  allowedActions?: ('view' | 'edit' | 'create' | 'delete')[];
  entityType?: 'paee' | 'pei' | 'pea' | 'rai';
  fallback?: React.ReactNode;
}

export const RoleBasedAccess: React.FC<RoleBasedAccessProps> = ({
  children,
  allowedActions = ['view'],
  entityType,
  fallback
}) => {
  const [userType, setUserType] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserType = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from('users')
        .select('type')
        .eq('email', user.email)
        .single();

      setUserType(data?.type || null);
      setLoading(false);
    };

    fetchUserType();
  }, []);

  if (loading) return null;

  // Estudantes e Responsáveis: apenas visualização e autorização
  if (userType === 'Estudante' || userType === 'Responsável') {
    const canPerformAction = allowedActions.includes('view');
    
    if (!canPerformAction) {
      return fallback || (
        <Alert variant="destructive">
          <ShieldAlert className="h-4 w-4" />
          <AlertDescription>
            Você não tem permissão para {allowedActions.join(', ')} este conteúdo.
            Estudantes e responsáveis podem apenas visualizar e autorizar.
          </AlertDescription>
        </Alert>
      );
    }
  }

  return <>{children}</>;
};
