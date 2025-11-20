
import React from 'react';
import DashboardCards from '@/components/dashboard/DashboardCards';
import RecentActivity from '@/components/dashboard/RecentActivity';
import RecentNotifications from '@/components/dashboard/RecentNotifications';
import MainLayout from '@/components/layout/MainLayout';
import { useIsMobile } from '@/hooks/use-mobile';
import { DeadlineAlertsCard } from '@/components/dashboard/DeadlineAlertsCard';
import { AuthorizationAlertCard } from '@/components/dashboard/AuthorizationAlertCard';

const Dashboard: React.FC = () => {
  const isMobile = useIsMobile();
  const [showSlowWarning, setShowSlowWarning] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setShowSlowWarning(true);
    }, 15000); // 15s para dashboard carregar

    return () => clearTimeout(timer);
  }, []);

  return (
    <MainLayout>
      <div className="space-y-4 sm:space-y-6 py-6">
        <div>
        <h1 className={`${isMobile ? 'text-xl' : 'text-xl sm:text-2xl'} font-bold tracking-tight`}>Dashboard</h1>
        <p className={`text-muted-foreground ${isMobile ? 'text-sm' : 'text-sm sm:text-base'}`}>
          Bem-vindo(a) ao Sistema para Atendimento Educacional Especializado.
        </p>
        </div>
        
        {showSlowWarning && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
            <p className="text-sm text-destructive">
              ⚠️ Alguns dados podem estar demorando para carregar. 
              Tente <button onClick={() => window.location.reload()} className="underline font-semibold">
                recarregar a página
              </button>.
            </p>
          </div>
        )}
        
        <AuthorizationAlertCard />
        
        <DashboardCards />

        <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
          <DeadlineAlertsCard />
          <RecentNotifications />
        </div>

        <RecentActivity />
      </div>
    </MainLayout>
  );
};

export default Dashboard;
