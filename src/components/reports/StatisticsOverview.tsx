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

export const StatisticsOverview = () => {
  const { stats, loading } = useReportsStats();

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full" />
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!stats) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Erro</AlertTitle>
        <AlertDescription>Não foi possível carregar as estatísticas.</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Critical Alerts */}
      {stats.deadlines.overdue > 0 && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Alertas Críticos</AlertTitle>
          <AlertDescription>
            Existem {stats.deadlines.overdue} prazo(s) vencido(s) que requerem atenção imediata.
          </AlertDescription>
        </Alert>
      )}

      {stats.deadlines.upcoming > 0 && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Prazos Próximos</AlertTitle>
          <AlertDescription>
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
        <CardHeader>
          <CardTitle>Relatório de Docentes</CardTitle>
        </CardHeader>
        <CardContent>
          <TeachersReport />
        </CardContent>
      </Card>

      {/* Deadlines Table */}
      <Card>
        <CardHeader>
          <CardTitle>Próximos Prazos</CardTitle>
        </CardHeader>
        <CardContent>
          <DeadlinesReport />
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Ações Rápidas - Exportar Relatórios</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <StudentCompleteReport />
            <CourseReport />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
