import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface RequiresPasswordChangeRouteProps {
  children: React.ReactNode;
}

const RequiresPasswordChangeRoute: React.FC<RequiresPasswordChangeRouteProps> = ({ children }) => {
  const { user } = useAuth();
  const [needsChange, setNeedsChange] = useState<boolean | null>(null);

  useEffect(() => {
    const checkPasswordChange = async () => {
      if (!user?.email) {
        setNeedsChange(false);
        return;
      }

      const { data } = await supabase
        .from('users')
        .select('force_password_change')
        .eq('email', user.email)
        .maybeSingle();

      setNeedsChange(data?.force_password_change || false);
    };

    checkPasswordChange();
  }, [user]);

  if (needsChange === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    );
  }

  if (!needsChange) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

export default RequiresPasswordChangeRoute;
