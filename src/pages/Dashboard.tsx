
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import DashboardCards from '@/components/dashboard/DashboardCards';
import RecentActivity from '@/components/dashboard/RecentActivity';
import MainLayout from '@/components/layout/MainLayout';
import { useIsMobile } from '@/hooks/use-mobile';

const Dashboard: React.FC = () => {
  const isMobile = useIsMobile();

  return (
    <MainLayout>
      <div className="space-y-4 sm:space-y-6">
        <div>
          <h1 className={`${isMobile ? 'text-xl' : 'text-xl sm:text-2xl'} font-bold tracking-tight`}>Dashboard</h1>
          <p className={`text-muted-foreground ${isMobile ? 'text-sm' : 'text-sm sm:text-base'}`}>
            Bem-vindo(a) ao Sistema PEI - Plano Educacional Individualizado.
          </p>
        </div>
        
        <Tabs defaultValue="overview" className="space-y-4 sm:space-y-6">
          <TabsList className={`grid w-full grid-cols-3 ${isMobile ? 'h-10' : 'h-11'}`}>
            <TabsTrigger value="overview" className={`${isMobile ? 'text-xs px-2' : 'text-xs sm:text-sm'}`}>
              Visão Geral
            </TabsTrigger>
            <TabsTrigger value="my-peis" className={`${isMobile ? 'text-xs px-2' : 'text-xs sm:text-sm'}`}>
              Meus PEIs
            </TabsTrigger>
            <TabsTrigger value="my-demands" className={`${isMobile ? 'text-xs px-2' : 'text-xs sm:text-sm'}`}>
              Minhas Demandas
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-4 sm:space-y-6">
            <DashboardCards />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
              <RecentActivity />
            </div>
          </TabsContent>
          
          <TabsContent value="my-peis">
            <div className={`text-center py-12 ${isMobile ? 'py-8' : ''}`}>
              <p className={`text-muted-foreground ${isMobile ? 'text-sm' : 'text-base'}`}>
                Você não possui PEIs atribuídos no momento.
              </p>
            </div>
          </TabsContent>
          
          <TabsContent value="my-demands">
            <div className={`text-center py-12 ${isMobile ? 'py-8' : ''}`}>
              <p className={`text-muted-foreground ${isMobile ? 'text-sm' : 'text-base'}`}>
                Você não possui demandas atribuídas no momento.
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
};

export default Dashboard;
