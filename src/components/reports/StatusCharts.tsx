import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from "recharts";

interface StatusCount {
  status: string;
  count: number;
}

interface StatusChartsProps {
  peisByStatus: StatusCount[];
  topTeachers: Array<{ name: string; totalPeas: number; finalizados: number }>;
  topCourses: Array<{ name: string; totalPaees: number }>;
}

const STATUS_COLORS: Record<string, string> = {
  'Finalizado': 'hsl(var(--chart-1))',
  'Em elaboração': 'hsl(var(--chart-2))',
  'Em revisão': 'hsl(var(--chart-3))',
};

export const StatusCharts = ({ peisByStatus, topTeachers, topCourses }: StatusChartsProps) => {
  const chartConfig = {
    count: { label: "Quantidade" },
    Finalizado: { label: "Finalizado", color: "hsl(var(--chart-1))" },
    "Em elaboração": { label: "Em elaboração", color: "hsl(var(--chart-2))" },
    "Em revisão": { label: "Em revisão", color: "hsl(var(--chart-3))" },
    "Cancelado": { label: "Cancelado", color: "hsl(var(--chart-4))" },
  };

  // Calcular distribuição global por status (todos os documentos)
  const totalEmElaboracao = (peisByStatus.find(s => s.status === 'Em elaboração')?.count || 0);
  const totalEmRevisao = (peisByStatus.find(s => s.status === 'Em revisão')?.count || 0);
  const totalFinalizados = (peisByStatus.find(s => s.status === 'Finalizado')?.count || 0);
  const totalCancelados = (peisByStatus.find(s => s.status === 'Cancelado')?.count || 0);

  const statusDistribution = [
    { status: 'Em elaboração', quantidade: totalEmElaboracao },
    { status: 'Em revisão', quantidade: totalEmRevisao },
    { status: 'Finalizado', quantidade: totalFinalizados },
    { status: 'Cancelado', quantidade: totalCancelados }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Distribuição de Status - PEIs</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent />} />
                <Pie
                  data={peisByStatus}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {peisByStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.status] || 'hsl(var(--chart-4))'} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Distribuição de Documentos por Status</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusDistribution}>
                <XAxis dataKey="status" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="quantidade" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {topCourses.length > 0 && (
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Cursos com mais estudantes PAEE</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topCourses}>
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="totalPaees" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
