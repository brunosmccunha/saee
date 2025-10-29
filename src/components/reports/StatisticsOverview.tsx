import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle } from "lucide-react";
import { useReportsStats } from "@/hooks/useReportsStats";
import { StatsCards } from "./StatsCards";
import { StatusCharts } from "./StatusCharts";
import { TeachersReport } from "./TeachersReport";
import { DeadlinesReport } from "./DeadlinesReport";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StudentCompleteReport } from "./StudentCompleteReport";
import { CourseReport } from "./CourseReport";
import { useIsMobile } from '@/hooks/use-mobile';

export const StatisticsOverview = () => {
  const { stats, loading } = useReportsStats();
  const isMobile = useIsMobile();

  if (loading) {
    return (
      <div className="space-y-4 sm:space-y-6">
        <Skeleton className={isMobile ? "h-20 w-full" : "h-24 w-full"} />
        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className={isMobile ? "h-28" : "h-32"} />
          ))}
        </div>
        <Skeleton className={isMobile ? "h-64 w-full" : "h-96 w-full"} />
      </div>
    );
  }

  if (!stats) {
    return (
      <Alert variant="destructive">
        <AlertCircle className={isMobile ? "h-3.5 w-3.5" : "h-4 w-4"} />
        <AlertTitle className={isMobile ? "text-sm" : ""}>Erro</AlertTitle>
        <AlertDescription className={isMobile ? "text-xs" : ""}>Não foi possível carregar as estatísticas.</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Critical Alerts */}
      {stats.deadlines.overdue > 0 && (
        <Alert variant="destructive">
          <AlertCircle className={isMobile ? "h-3.5 w-3.5" : "h-4 w-4"} />
          <AlertTitle className={isMobile ? "text-sm" : ""}>Alertas Críticos</AlertTitle>
          <AlertDescription className={isMobile ? "text-xs" : ""}>
            Existem {stats.deadlines.overdue} prazo(s) vencido(s) que requerem atenção imediata.
          </AlertDescription>
        </Alert>
      )}

      {stats.deadlines.upcoming > 0 && (
        <Alert>
          <AlertCircle className={isMobile ? "h-3.5 w-3.5" : "h-4 w-4"} />
          <AlertTitle className={isMobile ? "text-sm" : ""}>Prazos Próximos</AlertTitle>
          <AlertDescription className={isMobile ? "text-xs" : ""}>
            {stats.deadlines.upcoming} prazo(s) vence(m) nos próximos 7 dias.
          </AlertDescription>
        </Alert>
      )}

      {/* KPI Cards */}
      <StatsCards
        paees={stats.paees}
        peis={stats.peis}
        peas={stats.peas}
        rais={stats.rais}
      />

      {/* Charts */}
      <StatusCharts
        peisByStatus={stats.peis.byStatus}
        topTeachers={stats.topTeachers}
        topCourses={stats.topCourses}
      />

      {/* Teachers Report Table */}
      <Card>
        <CardHeader className={isMobile ? "p-4" : ""}>
          <CardTitle className={isMobile ? "text-base" : ""}>Relatório de Docentes</CardTitle>
        </CardHeader>
        <CardContent className={isMobile ? "p-4 pt-0" : ""}>
          <TeachersReport />
        </CardContent>
      </Card>

      {/* Deadlines Table */}
      <Card>
        <CardHeader className={isMobile ? "p-4" : ""}>
          <CardTitle className={isMobile ? "text-base" : ""}>Próximos Prazos</CardTitle>
        </CardHeader>
        <CardContent className={isMobile ? "p-4 pt-0" : ""}>
          <DeadlinesReport />
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader className={isMobile ? "p-4" : ""}>
          <CardTitle className={isMobile ? "text-base" : ""}>Ações Rápidas - Exportar Relatórios</CardTitle>
        </CardHeader>
        <CardContent className={isMobile ? "p-4 pt-0 space-y-3" : "space-y-4"}>
          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
            <StudentCompleteReport />
            <CourseReport />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
