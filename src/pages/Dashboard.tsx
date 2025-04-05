
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import DashboardCards from '@/components/dashboard/DashboardCards';
import RecentActivity from '@/components/dashboard/RecentActivity';
import MainLayout from '@/components/layout/MainLayout';

const Dashboard: React.FC = () => {
  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Bem-vindo(a) ao Sistema PEI - Plano Educacional Individualizado.
          </p>
        </div>
        
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="my-peis">Meus PEIs</TabsTrigger>
            <TabsTrigger value="my-demands">Minhas Demandas</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-6">
            <DashboardCards />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
              <RecentActivity />
            </div>
          </TabsContent>
          
          <TabsContent value="my-peis">
            <p className="text-center py-8 text-muted-foreground">
              Você não possui PEIs atribuídos no momento.
            </p>
          </TabsContent>
          
          <TabsContent value="my-demands">
            <p className="text-center py-8 text-muted-foreground">
              Você não possui demandas atribuídas no momento.
            </p>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
};

export default Dashboard;
