import MainLayout from '@/components/layout/MainLayout';
import { PermissionsAuditContent } from '@/components/audit/PermissionsAuditContent';

/**
 * Página de Auditoria de Permissões - versão standalone com MainLayout
 */
export default function PermissionsAuditReport() {
  return (
    <MainLayout>
      <div className="py-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Auditoria de Permissões</h1>
          <p className="text-muted-foreground">
            Análise detalhada de grupos, perfis e cache de permissões
          </p>
        </div>
        <PermissionsAuditContent />
      </div>
    </MainLayout>
  );
}
