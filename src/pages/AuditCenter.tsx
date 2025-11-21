import React from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield, History, UserX } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { PermissionsAuditContent } from '@/components/audit/PermissionsAuditContent';
import { AuditLogViewer } from '@/components/audit/AuditLogViewer';
import { DisciplineRemovalHistory } from '@/components/peis/DisciplineRemovalHistory';

/**
 * Central de Auditoria - Página unificada para auditoria de permissões, ações e remoções
 * Apenas acessível para Administração Geral e System Admin
 */
const AuditCenter: React.FC = () => {
  const [searchParams] = useSearchParams();
  const defaultTab = searchParams.get('tab') || 'permissions';

  return (
    <MainLayout>
      <div className="space-y-6 py-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Central de Auditoria</h1>
          <p className="text-muted-foreground">
            Auditoria completa de permissões, ações do sistema e histórico de remoções
          </p>
        </div>

        <Tabs defaultValue={defaultTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="permissions">
              <Shield className="h-4 w-4 mr-2" />
              Permissões
            </TabsTrigger>
            
            <TabsTrigger value="actions">
              <History className="h-4 w-4 mr-2" />
              Ações
            </TabsTrigger>
            
            <TabsTrigger value="removals">
              <UserX className="h-4 w-4 mr-2" />
              Remoções
            </TabsTrigger>
          </TabsList>

          <TabsContent value="permissions" className="space-y-6">
            <PermissionsAuditContent />
          </TabsContent>

          <TabsContent value="actions" className="space-y-6">
            <AuditLogViewer />
          </TabsContent>

          <TabsContent value="removals" className="space-y-6">
            <DisciplineRemovalHistory />
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
};

export default AuditCenter;
