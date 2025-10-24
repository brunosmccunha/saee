
import React from 'react';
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
          Bem-vindo(a) ao Sistema para Atendimento Educacional Especializado.
        </p>
        </div>
        
        <DashboardCards />

        <div className="space-y-4 sm:space-y-6">
          <RecentActivity />
        </div>
      </div>
    </MainLayout>
  );
};

export default Dashboard;
