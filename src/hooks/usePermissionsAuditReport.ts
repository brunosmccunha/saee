import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface ProfileDetail {
  id: string;
  name: string;
  group_id: string;
  group_name: string;
  is_system_profile: boolean;
  profile_type: string;
  permissions: string[];
}

export interface GroupDetail {
  id: string;
  name: string;
  is_protected: boolean;
}

export interface UserPermissionAudit {
  user_id: string;
  user_email: string;
  user_name: string;
  user_type: string;
  
  cached_roles: string[];
  cached_is_system_admin: boolean;
  cached_is_clai_admin: boolean;
  cached_is_group_admin: boolean;
  cache_updated_at: string;
  
  actual_roles: string[];
  actual_is_system_admin: boolean;
  actual_is_clai_admin: boolean;
  actual_is_group_admin: boolean;
  
  profile_count: number;
  group_count: number;
  profiles: ProfileDetail[];
  groups: GroupDetail[];
  
  has_cache_inconsistency: boolean;
  cache_role_mismatch: boolean;
  cache_admin_mismatch: boolean;
  missing_cache_entry: boolean;
  orphan_profiles: boolean;
}

export interface PermissionInconsistency {
  user_id: string;
  user_email: string;
  user_name: string;
  inconsistency_type: string;
  description: string;
  severity: 'error' | 'warning' | 'info';
}

export const usePermissionsAuditReport = () => {
  const [report, setReport] = useState<UserPermissionAudit[]>([]);
  const [inconsistencies, setInconsistencies] = useState<PermissionInconsistency[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchFullReport = async (filters?: {
    userId?: string;
    groupId?: string;
  }) => {
    setLoading(true);
    setErrorMessage(null);
    try {
      console.log('🔍 Buscando relatório completo de auditoria de permissões...');
      
      const { data, error } = await supabase.rpc('get_user_permissions_audit_report', {
        filter_user_id: filters?.userId || null,
        filter_group_id: filters?.groupId || null
      });

      if (error) {
        console.error('❌ Erro ao buscar relatório:', error);
        const errorMsg = error.message || 'Erro ao carregar relatório de auditoria';
        setErrorMessage(errorMsg);
        toast.error(errorMsg);
        throw error;
      }

      console.log('✅ Relatório recebido:', data);
      
      // Parse do JSONB retornado
      const reportData = Array.isArray(data) ? data : [];
      
      console.log('📊 Total de usuários no relatório:', reportData.length);
      
      setReport(reportData as unknown as UserPermissionAudit[]);
      return reportData as unknown as UserPermissionAudit[];
    } catch (error) {
      console.error('Erro ao buscar relatório:', error);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const fetchInconsistencies = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('detect_permission_inconsistencies');

      if (error) throw error;

      setInconsistencies((data || []) as unknown as PermissionInconsistency[]);
      return (data || []) as unknown as PermissionInconsistency[];
    } catch (error) {
      console.error('Erro ao detectar inconsistências:', error);
      toast.error('Erro ao detectar inconsistências');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const syncUserCache = async (userId: string) => {
    setSyncing(true);
    try {
      const { error } = await supabase.rpc('sync_user_cache', {
        target_user_id: userId
      });

      if (error) throw error;

      toast.success('Cache sincronizado com sucesso');
      
      // Recarregar relatório
      await fetchFullReport();
    } catch (error) {
      console.error('Erro ao sincronizar cache:', error);
      toast.error('Erro ao sincronizar cache');
    } finally {
      setSyncing(false);
    }
  };

  const syncAllMissingCaches = async () => {
    setSyncing(true);
    try {
      const { data, error } = await supabase.rpc('sync_missing_user_cache');

      if (error) throw error;

      toast.success(
        data && typeof data === 'number'
          ? `Cache sincronizado para ${data} usuário(s)`
          : 'Cache sincronizado com sucesso'
      );

      await fetchFullReport();
    } catch (error) {
      console.error('Erro ao sincronizar cache em lote:', error);
      toast.error('Erro ao sincronizar cache em lote');
    } finally {
      setSyncing(false);
    }
  };

  const exportToCSV = () => {
    if (report.length === 0) {
      toast.error('Nenhum dado para exportar');
      return;
    }

    const headers = [
      'Email',
      'Nome',
      'Tipo',
      'Roles (Cache)',
      'Roles (Real)',
      'Admin Sistema (Cache)',
      'Admin Sistema (Real)',
      'CLAI Admin (Cache)',
      'CLAI Admin (Real)',
      'Admin Grupo (Cache)',
      'Admin Grupo (Real)',
      'Qtd Perfis',
      'Qtd Grupos',
      'Status',
      'Inconsistências'
    ];

    const rows = report.map(user => [
      user.user_email,
      user.user_name,
      user.user_type,
      user.cached_roles?.join('; ') || '',
      user.actual_roles?.join('; ') || '',
      user.cached_is_system_admin ? 'Sim' : 'Não',
      user.actual_is_system_admin ? 'Sim' : 'Não',
      user.cached_is_clai_admin ? 'Sim' : 'Não',
      user.actual_is_clai_admin ? 'Sim' : 'Não',
      user.cached_is_group_admin ? 'Sim' : 'Não',
      user.actual_is_group_admin ? 'Sim' : 'Não',
      user.profile_count,
      user.group_count,
      user.has_cache_inconsistency ? 'Inconsistente' : 'OK',
      [
        user.missing_cache_entry && 'Sem cache',
        user.cache_role_mismatch && 'Roles diferentes',
        user.cache_admin_mismatch && 'Flags diferentes',
        user.orphan_profiles && 'Perfis órfãos'
      ].filter(Boolean).join('; ') || 'Nenhuma'
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `auditoria-permissoes-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    
    toast.success('Relatório exportado com sucesso');
  };

  const exportToJSON = () => {
    if (report.length === 0) {
      toast.error('Nenhum dado para exportar');
      return;
    }

    const json = JSON.stringify(report, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `auditoria-permissoes-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    toast.success('Relatório exportado com sucesso');
  };

  return {
    report,
    inconsistencies,
    loading,
    syncing,
    errorMessage,
    fetchFullReport,
    fetchInconsistencies,
    syncUserCache,
    syncAllMissingCaches,
    exportToCSV,
    exportToJSON
  };
};
