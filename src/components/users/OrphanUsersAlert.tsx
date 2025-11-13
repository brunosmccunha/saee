import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

export const OrphanUsersAlert = () => {
  const [orphanCount, setOrphanCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkOrphanUsers();
  }, []);

  const checkOrphanUsers = async () => {
    try {
      // Verificar se usuário tem permissão de admin
      const { data: isAdmin } = await supabase.rpc('is_system_admin');
      
      if (!isAdmin) {
        setLoading(false);
        return;
      }

      // Chamar edge function apenas para verificar órfãos (modo diagnóstico)
      const { data, error } = await supabase.functions.invoke('sync-users-auth', {
        body: {}
      });

      if (error) throw error;

      if (data && data.orphan_users > 0) {
        setOrphanCount(data.orphan_users);
      }
    } catch (error) {
      console.error('Erro ao verificar usuários órfãos:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || orphanCount === null || orphanCount === 0) {
    return null;
  }

  return (
    <Alert variant="destructive" className="mb-6">
      <AlertTriangle className="h-4 w-4" />
      <AlertTitle>Atenção: Usuários sem Autenticação Detectados</AlertTitle>
      <AlertDescription className="mt-2 space-y-2">
        <p>
          Foram encontrados <strong>{orphanCount} usuário(s)</strong> cadastrados na tabela de usuários
          mas que não possuem autenticação configurada. Estes usuários não conseguem fazer login no sistema.
        </p>
        <Link to="/user-audit">
          <Button variant="outline" size="sm" className="mt-2">
            Ir para Dashboard de Auditoria
          </Button>
        </Link>
      </AlertDescription>
    </Alert>
  );
};
